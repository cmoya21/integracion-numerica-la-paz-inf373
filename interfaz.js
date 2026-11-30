"use strict";
const el = id => document.getElementById(id);
const fmt = x => x.toLocaleString("es-BO",{minimumFractionDigits:6,maximumFractionDigits:6,useGrouping:false});
const casos={
  auto:{x:"t (s)",y:"v (mi/h)",unidad:"mi",titulo:"Distancia recorrida",escala:1/3600},
  agua:{x:"r (in)",y:"2πr v(r) (in²/s)",unidad:"in³/s",titulo:"Caudal volumétrico",escala:1},
  prueba:{x:"x (u)",y:"x² (u²)",unidad:"u³",titulo:"Integral de x²",escala:1},
  libre:{x:"x (uₓ)",y:"y (uᵧ)",unidad:"uₓ·uᵧ",titulo:"Integral de los datos",escala:1}
};
function celda(fila,texto){ fila.insertCell().textContent=texto; }
function numero(id){
  const dato=el(id).value.trim();
  if(!dato) throw Error("Completa los límites y el número de subintervalos.");
  return Number(dato);
}
function configurar(){
  const caso=el("caso").value, tabla=["auto","libre"].includes(caso);
  el("modoTabla").hidden=!tabla; el("modoFuncion").hidden=tabla;
  el("datos").value=(caso==="auto"?Integral.velocidad.map((v,i)=>[i,v]):[[0,0],[1,1],[2,4]]).map(p=>p.join(", ")).join("\n");
  el("a").value=0; el("b").value=caso==="agua"?0.25:2; el("n").value=8;
  el("funcion").textContent=caso==="agua"?"160πr (1 − r/0,25)^(1/7)":"f(x) = x²";
  el("metodo").value=caso==="auto"?"mixto":"s13"; mostrar();
}
function entrada(caso){
  if(caso==="auto" || caso==="libre") return {datos:Integral.pares(el("datos").value),ref:null};
  const a=numero("a"), b=numero("b"), n=numero("n");
  if(caso==="agua" && (a<0 || b>0.25)) throw Error("El radio físico debe quedar entre 0 y 0,25 pulgadas.");
  const primitiva=r=>{const u=1-r/0.25; return -10*Math.PI*(7/8*u**(8/7)-7/15*u**(15/7));};
  const agua=caso==="agua";
  return {datos:Integral.generar(agua?Integral.anillo:x=>x*x,a,b,n),
    ref:agua?primitiva(b)-primitiva(a):(b**3-a**3)/3};
}
function dibujar(datos,c){
  const ys=datos.map(p=>p[1]), min=Math.min(0,...ys), max=Math.max(0,...ys);
  const X=v=>56+407*(v-datos[0][0])/(datos.at(-1)[0]-datos[0][0]);
  const Y=v=>153-118*(v-min)/(max-min || 1);
  const puntos=datos.map(([x,y])=>X(x)+","+Y(y)).join(" ");
  const eje=Y(0), etiqueta=v=>Number(v.toPrecision(4)).toString();
  el("grafica").innerHTML='<path d="M56 26 V153 H463" fill="none" stroke="#7d9188"/>'+
    '<polygon points="56,'+eje+' '+puntos+' 463,'+eje+'" fill="#aad8c7" opacity=".75"/>'+
    '<polyline points="'+puntos+'" stroke="#116649" fill="none" stroke-width="2.5"/>'+
    (datos.length<=65?datos.map(([x,y])=>'<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="2.7" fill="#15513e"/>').join(""):"")+
    '<g fill="#274239" font-family="Arial" font-size="13"><text x="4" y="15">'+c.y+'</text><text x="49" y="38" text-anchor="end">'+etiqueta(max)+'</text><text x="49" y="155" text-anchor="end">'+etiqueta(min)+'</text><text x="55" y="174">'+etiqueta(datos[0][0])+'</text><text x="463" y="174" text-anchor="end">'+etiqueta(datos.at(-1)[0])+'</text><text x="260" y="191" text-anchor="middle">'+c.x+'</text></g>';
}
function mostrar(){
  el("aviso").textContent="";
  try{
    const caso=el("caso").value, c=casos[caso], {datos,ref}=entrada(caso);
    const metodo=el("metodo").value, r=Integral.calcular(datos,metodo), valor=r.valor*c.escala;
    el("total").textContent=fmt(valor)+" "+c.unidad;
    el("magnitud").textContent=c.titulo;
    el("detalle").textContent="n = "+(datos.length-1)+" · h = "+fmt(r.h)+(caso==="auto"?" s":caso==="agua"?" in":" u");
    el("contexto").textContent=caso==="auto"?"Equivale a "+fmt(valor*1609.344)+" m. Las lecturas no proporcionan una distancia exacta.":ref===null?"Los datos propios carecen de referencia analítica.":"Referencia analítica del intervalo: "+fmt(ref)+" "+c.unidad+".";
    dibujar(datos,c); el("pie").textContent="Área sombreada entre los nodos y el eje horizontal.";
    el("colx").textContent=c.x; el("coly").textContent=c.y;
    el("nota").textContent="El factor incluye el multiplicador de la regla. La suma de los aportes da la integral."+(caso==="auto"?" Aquí los aportes están en (mi/h)·s. Para obtener millas se divide la suma entre 3600.":"");
    el("filas").replaceChildren();
    datos.forEach(([x,y],i)=>{const row=el("filas").insertRow(); [i,fmt(x),fmt(y),fmt(r.pesos[i]),fmt(r.aportes[i])].forEach(v=>celda(row,v));});
    el("comparacion").replaceChildren();
    for(const [id,nombre] of Object.entries(Integral.metodos)){
      if(id==="mixto" && datos.length!==8) continue;
      const row=el("comparacion").insertRow(); celda(row,nombre);
      try{const v=Integral.calcular(datos,id).valor*c.escala; const e=Math.abs(v-ref);
        [fmt(v)+" "+c.unidad,ref===null?"Sin referencia":fmt(e)+" "+c.unidad,ref===null || ref===0?"—":fmt(e/Math.abs(ref)*100)].forEach(s=>celda(row,s));
      }catch(error){const td=row.insertCell();td.colSpan=3;td.textContent=error.message;}
    }
    el("salida").hidden=false;
  }catch(error){el("aviso").textContent=error.message;el("salida").hidden=true;}
}
for(const [id,nombre] of Object.entries(Integral.metodos)) el("metodo").add(new Option(nombre,id));
el("caso").addEventListener("change",configurar);
el("controles").addEventListener("submit",e=>{e.preventDefault();mostrar();});
el("controles").addEventListener("input",e=>{if(e.target.id!=="caso"){el("salida").hidden=true;el("aviso").textContent="Pulsa Calcular integral para actualizar."; }});
configurar();
