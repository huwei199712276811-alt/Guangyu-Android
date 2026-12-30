// SPDX-License-Identifier: GPL-3.0-or-later
// 2026-12-18 LUT Studio: WASI memory adapter and mobile SDR renderer.
// Uses SpektraLab setup maths (Hanze Qiu) derived from spektrafilm (Andrea Volpato).
#include "printing.hpp"
#include "curves.hpp"
#include <map>
#include <algorithm>
#include <cstring>
using namespace spk;
using namespace std;
unsigned char* mobile_blob; size_t mobile_bytes;
static vector<unsigned char> archive;
static map<string,string> files;
static vector<string> names;
static string error37;
// ABI retains the original first 13 slots. The worker writes defaults on every job.
static double cfg[20]={0,1,1,0,0,0,0,1,0,0,0,0,0,1,1,1,1,1,0,0};
static float table37[33*33*33*3];
static Blob blob;
static Colour colour;
static Json filters;
static Mat3 toXYZ;
static Vec tc;
static size_t side;
static string cached;
bool mobile_read(const string& s,string& v){
 auto key=s.substr(s.find_last_of('/')+1);key=key.substr(0,key.find_last_of('.'));
 auto it=files.find(key);if(it==files.end())return false;
 v=it->second;return true;
}
extern "C" unsigned char* reserve_lab(int n){archive.resize(n);return archive.data();}
extern "C" const char* lab_error(){return error37.c_str();}
extern "C" float* lab_buf(){return table37;}
extern "C" double* lab_cfg(){return cfg;}
extern "C" int init_lab(){
 size_t at=0;
 auto next=[&](){uint32_t n=0;if(at+4<=archive.size()){memcpy(&n,&archive[at],4);at+=4;}return n;};
 mobile_bytes=next();if(mobile_bytes==0||mobile_bytes>archive.size()-at)return 0;
 mobile_blob=&archive[at];at+=mobile_bytes;
 while(at<archive.size()){
  size_t k=next(),n=next();if(!k||!n||k>archive.size()-at||n>archive.size()-at-k)return 0;
  string key((char*)&archive[at],k);at+=k;
  files[key]=string((char*)&archive[at],n);at+=n;
  if(key!="neutral_print_filters")names.push_back(key);
 }
 return names.size()>=28&&blob.open("lab",error37)&&colour.init(blob,error37)&&Json::parse(files["neutral_print_filters"],filters,error37);
}
static void develop(const Vec& x,const Vec& y,const double in[3],double out[3]){
 for(int c=0;c<3;c++){
  auto it=upper_bound(x.begin(),x.end(),in[c]);
  size_t j=clamp<size_t>(it-x.begin(),1,x.size()-1);
  double w=clamp((in[c]-x[j-1])/(x[j]-x[j-1]),0.,1.);
  out[c]=y[3*(j-1)+c]*(1-w)+y[3*j+c]*w;
 }
}
static void integrate(const SpectralConstants& s,const double d[3], double v[3]){
 v[0]=v[1]=v[2]=0;
 for(int l=0;l<81;l++){
  auto k=l*3;const double* ch=&s.channel_density[k],*f=&s.illum_x_sens[k];
  if(f[0]==0&&f[1]==0&&f[2]==0)continue;
  double t=exp(-2.302585092994046*(s.base_density[l]+d[0]*ch[0]+d[1]*ch[1]+d[2]*ch[2]));
  v[0]+=f[0]*t;v[1]+=f[1]*t;v[2]+=f[2]*t;
 }
}
extern "C" int render_lab(int film,int paper,int size){
 error37.clear();
 if(film<0||paper<0||film>=int(names.size())||paper>=int(names.size())||size<2||size>33)return 0;
 for(double x:cfg)if(!isfinite(x)){error37="nonfinite setting";return 0;}
 for(int i=13;i<=17;i++)if(!(cfg[i]>0)){error37="invalid print gamma";return 0;}
 Params p;
 if(!init_params("",names[film],names[paper],filters,p,error37))return 0;
 auto &f=p.film,&pr=p.print;
 bool pos=f.info.is_positive(),bw=f.info.channel_model=="bw";
 p.camera.exposure_compensation_ev=cfg[0];
 p.film_render.density_curve_gamma=cfg[1];
 p.film_render.dir_couplers.amount=cfg[2];
 p.enlarger.print_exposure_compensation=false;
 p.enlarger.y_filter_shift=cfg[4];p.enlarger.m_filter_shift=cfg[5];p.enlarger.preflash_exposure=cfg[6];
 auto &morph=p.print_render.density_curves_morph;
 morph.gamma_factor_fast=cfg[13];morph.gamma_factor_slow=cfg[14];
 morph.gamma_factor_red=cfg[15];morph.gamma_factor_green=cfg[16];morph.gamma_factor_blue=cfg[17];
 p.enlarger.preflash_y_filter_shift=cfg[18];p.enlarger.preflash_m_filter_shift=cfg[19];
 morph.active=true;morph.gamma_factor=cfg[7];morph.developer_exhaustion=cfg[8];
 const char* filters37[]={"","w8","w11","w12","w15","w21","w25","w47","w58"};
 p.camera.filter=filters37[clamp(int(cfg[12]),0,8)];
 const auto cacheID=names[film]+":"+p.camera.filter;
 if(cached!=cacheID){
  cached.clear();Vec sens;
  if(!film_sensitivity(colour,blob,f,p.camera,sens,error37)||
    !build_tc_lut(colour,blob,f,p.settings,p.io.input_gamut_compress,sens,tc,side,error37)||
    !tc_b_matrix(colour,blob,"sRGB",f.info.reference_illuminant,toXYZ,error37))return 0;
  cached=cacheID;
 }
 PrintConstants pc;Vec curves;
 if(!pos&&(!print_constants(colour,blob,p,tc,side,pc,error37)||
  !print_curves_morph(pr.data.log_exposure,pr.data.model,morph,false,curves,error37)))return 0;
 const auto& scan=pos?f:pr;
 Vec light;Mat3 toSRGB;double white[2];
 if(!standard_illuminant(colour,blob,scan.info.viewing_illuminant,light,error37))return 0;
 illuminant_to_xy(colour,light,white);
 if(!colour.matrix_XYZ_to_RGB("sRGB",white,"CAT02",toSRGB,error37))return 0;
 const auto& cmf=colour.cmfs_1931_2deg();
 double norm=0;for(int i=0;i<81;i++)norm+=light[i]*cmf[i*3+1];
 SpectralConstants sc;
 prepare_spectral_constants(scan.data.channel_density,scan.data.base_density,light,cmf,norm,sc);
 double mat[9];Vec before;dir_couplers_matrix(p.film_render.dir_couplers,mat);
 density_curves_before_dir_couplers(f.normalized_curves,f.data.log_exposure,mat,pos,before);
 double levels[33];for(int i=0;i<size;i++)levels[i]=colour.cctf_decode(double(i)/(size-1),"sRGB")*exp2(cfg[0]);
 double prExp=exp2(cfg[3]),scanExp=exp2(cfg[9]),wr=exp2(cfg[10]),wb=1/wr;
 size_t j=0;
 for(int b=0;b<size;b++)for(int g=0;g<size;g++)for(int r=0;r<size;r++){
  double src[3]={levels[r]*wr,levels[g],levels[b]*wb},xyz[3],raw[3],uv[2],ex[3],d[3],d0[3],rgb[3];
  toXYZ.apply(src,xyz);double br=max(1.e-10,xyz[0]+xyz[1]+xyz[2]);
  double xy[2]={xyz[0]/br,xyz[1]/br};tri2quad(xy,uv);
  lut2d_cubic_host(tc,side,uv,raw);
  for(int c=0;c<3;c++)ex[c]=log10(max(1.e-10,raw[c]*br))*cfg[1];
  develop(f.data.log_exposure,f.normalized_curves,ex,d0);
  if(cfg[2]>0){
   for(int c=0;c<3;c++)for(int k=0;k<3;k++)ex[c]-=(pos?f.density_max[k]-d0[k]:d0[k])*mat[k*3+c];
   develop(f.data.log_exposure,before,ex,d);
  }else copy(d0,d0+3,d);
  if(!pos){
   integrate(pc.spectral,d,raw);
   for(int c=0;c<3;c++)ex[c]=log10(max(1.e-10,raw[c]*pc.gain[c]*prExp+pc.offset[c]));
   develop(pr.data.log_exposure,curves,ex,d);
  }
  integrate(sc,d,xyz);toSRGB.apply(xyz,rgb);
  if(bw)rgb[0]=rgb[1]=rgb[2]=xyz[1];
  for(double v:rgb){
   if(!isfinite(v)){error37="nonfinite spectral output";return 0;}
   v=clamp(v*scanExp+cfg[11],0.,1.);
   table37[j++]=v<.0031308?v*12.92:1.055*pow(v,1/2.4)-.055;
  }
 }
 return 1;
}
