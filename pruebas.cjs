const {test} = require("node:test");
const assert = require("node:assert/strict");
const I = require("./integracion.js");
const cerca=(a,b)=>assert.ok(Math.abs(a-b)<1e-10, a+" frente a "+b);
for(const n of [4,8]){
  const datos=I.generar(x=>x*x,0,2,n);
  test("x² de 0 a 2 con n="+n+" · trapecio y Simpson 1/3",()=>{
    cerca(I.calcular(datos,"trap").valor,8/3+4/(3*n*n));
    cerca(I.calcular(datos,"s13").valor,8/3);
    assert.throws(()=>I.calcular(datos,"s38"),/múltiplo/);
  });
}
test("Simpson 3/8 integra x² y x³ con n=6",()=>{
 for(const p of [2,3]) cerca(I.calcular(I.generar(x=>x**p,0,2,6),"s38").valor,2**(p+1)/(p+1));
});
test("Ejercicio 19 · conversión a millas y metros; reglas incompatibles",()=>{
 const d=I.velocidad.map((v,i)=>[i,v]);
 cerca(I.calcular(d,"trap").valor/3600,0.14708333333333334);
 cerca(I.calcular(d,"mixto").valor*0.44704,236.68905333333333);
 assert.throws(()=>I.calcular(d,"s13"),/par/); assert.throws(()=>I.calcular(d,"s38"),/múltiplo/);
});
test("Ejercicio 23 · valores de referencia para 4, 8 y 12 intervalos",()=>{
 for(const [n,t,s] of [[4,10.27337909031827,11.326659778896095],[8,11.681777915463504,12.151244190511914],[12,12.10972845917329,12.402935845409743]]){
  const d=I.generar(I.anillo,0,0.25,n); cerca(I.calcular(d,"trap").valor,t); cerca(I.calcular(d,"s13").valor,s);
 }
 cerca(I.calcular(I.generar(I.anillo,0,0.25,12),"s38").valor,12.339272130280168);
});
test("Rechaza datos incompletos, repetidos, no numéricos y h variable",()=>{
 for(const s of ["1,","1,2,3","0,NaN","x,1",""]) assert.throws(()=>I.pares(s));
 for(const s of ["1,2\n1,3","1,2\n0,3","0,1\n1,3\n3,2"]) assert.throws(()=>I.calcular(I.pares(s),"trap"));
});
test("Rechaza n fraccionario o nulo, límites invertidos y función no finita",()=>{
 for(const n of [0,1.5,2001]) assert.throws(()=>I.generar(x=>x,0,1,n));
 assert.throws(()=>I.generar(x=>x,1,0,8));
 assert.throws(()=>I.calcular(I.generar(x=>1/x,0,1,4),"trap"));
});
test("Datos con signo y regla mixta sobre una función cúbica",()=>{
 cerca(I.calcular(I.generar(x=>x**3,-1,1,7),"mixto").valor,0);
});
