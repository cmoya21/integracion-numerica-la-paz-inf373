"use strict";
const Integral = (() => {
  const velocidad = [0, 14, 39, 69, 95, 114, 129, 139];
  const metodos = {trap: "Trapecio compuesto", s13: "Simpson 1/3", s38: "Simpson 3/8", mixto: "Simpson combinado (4 + 3)"};
  function pares(texto) {
    return texto.trim().split(/\r?\n/).map((linea, i) => {
      const campos = linea.trim().split(/\s*[,;]\s*|\s+/);
      if (campos.length !== 2 || campos.some(v => v === "" || !Number.isFinite(Number(v))))
        throw Error("Fila " + (i+1) + " inválida. Escribe dos números por fila y usa punto decimal.");
      return campos.map(Number);
    });
  }
  function generar(f, a, b, n) {
    if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) throw Error("Los límites deben ser finitos y a < b.");
    if (!Number.isInteger(n) || n < 1 || n > 2000) throw Error("Usa un número entero de 1 a 2000 subintervalos.");
    return Array.from({length:n+1}, (_,i) => {
      const x = i===n ? b : a + (b-a)*i/n;
      return [x,f(x)];
    });
  }
  function malla(datos) {
    if (datos.length<2 || datos.length>2001) throw Error("Ingresa entre 2 y 2001 pares.");
    const n=datos.length-1, h=(datos[n][0]-datos[0][0])/n;
    for (const [i,p] of datos.entries()) {
      if (p.length!==2 || !p.every(Number.isFinite)) throw Error("Hay un nodo o una función con valor no finito.");
      if (i===0) continue;
      const paso=p[0]-datos[i-1][0];
      if (!(paso>0)) throw Error("Las abscisas deben ser estrictamente crecientes.");
      if (Math.abs(paso-h)>1e-7*Math.abs(h)) throw Error("La separación h debe ser uniforme.");
    }
    return h;
  }
  function factores(n, metodo) {
    if (metodo==="mixto") {
      if(n!==7) throw Error("La combinación 4 + 3 requiere n = 7.");
      const f=Array(8).fill(0);
      factores(4,"s13").forEach((v,i)=>{f[i]+=v;});
      factores(3,"s38").forEach((v,i)=>{f[4+i]+=v;});
      return f;
    }
    if (!(metodo in metodos)) throw Error("Método desconocido.");
    if(metodo==="s13" && n%2) throw Error("Simpson 1/3 requiere n par.");
    if(metodo==="s38" && n%3) throw Error("Simpson 3/8 requiere n múltiplo de 3.");
    return Array.from({length:n+1},(_,i)=>{
      const extremo=i===0 || i===n;
      if(metodo==="trap") return extremo ? 0.5 : 1;
      if(metodo==="s13") return (extremo ? 1 : i%2 ? 4 : 2)/3;
      return (extremo ? 1 : i%3 ? 3 : 2)*3/8;
    });
  }
  function calcular(datos,metodo) {
    const h=malla(datos), pesos=factores(datos.length-1,metodo);
    const aportes=datos.map((p,i)=>h*pesos[i]*p[1]);
    const valor=aportes.reduce((a,b)=>a+b,0);
    if(!Number.isFinite(valor)) throw Error("Resultado fuera de rango.");
    return {h,pesos,aportes,valor};
  }
  function anillo(r) { return 160*Math.PI*r*(1-r/0.25)**(1/7); }
  return {velocidad,metodos,pares,generar,malla,calcular,anillo,caudalExacto:49*Math.PI/12};
})();
if(typeof module !== "undefined") module.exports=Integral;
