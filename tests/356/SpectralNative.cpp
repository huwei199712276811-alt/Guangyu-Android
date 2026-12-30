#include <fstream>
#include <iostream>
#include "../../darkroom/mobile.cpp"
int main(){
 std::ifstream store("assets/lab/materials.bin",std::ios::binary|std::ios::ate);
 int length=store.tellg();if(length<=0)return 2;
 store.seekg(0);store.read(reinterpret_cast<char*>(reserve_lab(length)),length);
 if(!store||!init_lab())return 3;
 std::ofstream("tests/356/native-schema.json")<<transport_schema().dump();
 std::ofstream prefs("tests/356/material-defaults.jsonl"),table("tests/356/native.f32",std::ios::binary);
 std::string f,p;
 while(std::cin>>f>>p){
  Params q;std::string err;
  if(!init_params("",f,p,filters,q,err))return 4;
  prefs<<read_params(q).dump()<<"\n";
  int x=find(names.begin(),names.end(),f)-names.begin(),y=find(names.begin(),names.end(),p)-names.begin();
  if(f=="kodak_portra_400"&&p=="kodak_portra_endura")for(int i=12;i<20;i++){
   for(int k=13;k<20;k++)cfg[k]=k<=17?1.:0.;
   cfg[6]=i>=18?.015:0;if(i>12)cfg[i]=i>=18?15.:1.23;
   if(!render_lab(x,y,9))return 5;
   table.write(reinterpret_cast<const char*>(lab_buf()),9*9*9*3*sizeof(float));
  }
 }
 return (!prefs||!table);
}
