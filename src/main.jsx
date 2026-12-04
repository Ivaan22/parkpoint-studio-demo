import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Icon,Car,Dial,CardArt} from './Art';
import './studio.css';

const key='parkpoint-studio-v1', spots=['B-01','B-02','B-03','B-04','B-05','B-06'],occupied={'B-02':'silver','B-06':'bronze'};
const fresh=()=>({stage:'plan',plate:'BBCC12',spot:'B-05',mins:60,perk:false,receipts:[]});
function restore(){try{const s=JSON.parse(localStorage.getItem(key));if(s&&['plan','active','paid','done'].includes(s.stage)&&spots.includes(s.spot)&&!occupied[s.spot]&&Number.isInteger(s.mins/30)&&s.mins>=30&&s.mins<=210&&typeof s.plate==='string'&&Array.isArray(s.receipts))return s}catch{}return fresh()}
const cash=n=>'$'+new Intl.NumberFormat('de-DE').format(n), duration=n=>(n>=60?Math.floor(n/60)+' h':'')+(n%60?(n>=60?' ':'')+n%60+' min':''),valid=p=>/^(?:[A-Z]{4}\d{2}|[A-Z]{2}\d{4})$/.test(p);
function Action({children,onClick,disabled=false,light=false}){return <button className={'action '+(light?'light':'')} onClick={onClick} disabled={disabled}><span>{children}</span><Icon name="arrow"/></button>}
function App(){
 const [s,set]=useState(restore),[view,V]=useState('welcome'),[modal,M]=useState(''),[error,E]=useState(''),[notice,N]=useState('');
 const dialog=useRef(null), previous=useRef(null);
 const plan=s.stage==='plan',active=s.stage==='active',paid=s.stage==='paid',done=s.stage==='done',base=s.mins*20,total=Math.round(base*(s.perk?.8:1));
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{}},[s]);
 useEffect(()=>{if(modal){previous.current=document.activeElement;dialog.current?.showModal()}else if(dialog.current?.open){dialog.current.close();previous.current?.focus()}},[modal]);
 useEffect(()=>{if(!notice)return;const id=setTimeout(()=>N(''),3500);return()=>clearTimeout(id)},[notice]);
 function update(p){set(old=>({...old,...p}))}
 function go(v){V(v);E('');window.scrollTo({top:0});requestAnimationFrame(()=>document.getElementById('pane-'+v)?.focus({preventScroll:true}))}
 function enter(){if(!plan)return;if(!valid(s.plate)){E('Usa una patente como BBCC12 o AB1234.');document.getElementById('plate')?.focus();return}update({stage:'active'});go('map');N('Patente reconocida. Estadía iniciada.')}
 function settle(){if(!active)return;update({stage:'paid'});go('map');N('Pago aprobado. Puedes salir.')}
 function leave(){if(!paid)return;set(old=>({...old,stage:'done',receipts:[{id:Date.now(),plate:old.plate,spot:old.spot,mins:old.mins,total,perk:old.perk},...old.receipts]}));go('pay')}
 function reset(){set(old=>({...fresh(),receipts:old.receipts}));M('');go('welcome')}
 function start(){set(old=>({...fresh(),plate:'',receipts:old.receipts}));M('');go('vehicle')}
 function register(){if(!valid(s.plate)){E('Usa BBCC12 o AB1234.');return}go('time')}
 const panel=(v)=>'pane '+v+(view===v?' current':'');
 const top=(name,icon,action,label)=> <div className="paneTop"><span><i className="miniDot"/>{name}</span><button className="square" aria-label={label} onClick={action}><Icon name={icon}/></button></div>;
 const heading=(a,b)=><h1>{a}<br/><em>{b}</em></h1>;
 const receipt=s.receipts[0];
 return <div className="studio"><header className="mast"><img src="./parkpoint.png" alt="ParkPoint"/><div className="mastRight"><span className="sim"><i/>Demo interactiva</span><button onClick={()=>M('menu')} aria-label="Abrir menú"><Icon name="menu"/></button></div></header>
 <main className="screens">
 <section id="pane-welcome" tabIndex="-1" className={panel('welcome')}>{top('ParkPoint · Chile','pin',()=>M('lot'),'Información del recinto')}{heading('Estaciona','sin ticket.')}<div className="introArt"><Car/></div><div className="timeBottom"><h2>Providencia Norte</h2><p>Prueba el recorrido desde el registro de tu vehículo hasta la salida del estacionamiento.</p><Action onClick={start}>Comenzar recorrido</Action>{!plan&&<button className="sheetRow" onClick={()=>go(done?'pay':'map')}>{done?'Ver último comprobante':'Continuar estadía anterior'}</button>}</div></section>
 <section id="pane-vehicle" tabIndex="-1" className={panel('vehicle')}>{top('Mi vehículo','car',()=>M('vehicle'),'Ayuda de patente')}{heading('Registra','tu patente.')}<div className="introArt"><Car tone="bronze"/></div><form className="timeBottom" onSubmit={e=>{e.preventDefault();register()}}><label htmlFor="plate">Patente del vehículo</label><input className="plateInput" id="plate" placeholder="BBCC12" value={s.plate} maxLength={6} autoCapitalize="characters" autoComplete="off" onChange={e=>{update({plate:e.target.value.toUpperCase().replace(/[. -]/g,'')});E('')}}/><p>Para la demo puedes usar BBCC12.</p>{error&&<p className="err" role="alert">{error}</p>}<button className="action">Registrar y continuar <Icon name="arrow"/></button></form></section>
 <section id="pane-entry" tabIndex="-1" className={panel('entry')}>{top('Acceso norte','layers',()=>M('lot'),'Información del acceso')}{heading('Lectura de','entrada.')}<div className="scanPlate">{s.plate}</div><div className="timeBottom"><h2>Frente a la barrera</h2><p>Simula la lectura de tu patente para abrir la estadía en la plaza {s.spot}. Tiempo de muestra: {duration(s.mins)}.</p><button className="sheetRow" onClick={()=>go('map')}>← Cambiar plaza</button><Action onClick={enter}>Simular lectura de entrada</Action></div></section>
 <section tabIndex="-1" id="pane-time" className={panel('time')} aria-label="Preparar estadía">
 {top('Mi vehículo','car',()=>M('vehicle'),'Ver vehículo')}{heading('Tiempo de','estadía')}
 <div className="timeContext"><Icon name="time" size={15}/> Duración de muestra</div><Dial value={s.mins} disabled={!plan} onChange={mins=>update({mins})}/>
 <div className="timeBottom"><button className="sheetRow" onClick={()=>go('vehicle')}>← Editar patente · {s.plate}</button>
 <div className="summaryline"><span>Tarifa de muestra</span><b>$20 / min</b></div>
 <Action onClick={()=>go('map')}>Elegir plaza</Action></div>
 </section>
 <section tabIndex="-1" id="pane-map" className={panel('map')} aria-label="Plano del estacionamiento">
 {top('Providencia Norte','layers',()=>M('lot'),'Información del recinto')}
 {heading(plan?'Elige':paid?'Salida':done?'Estadía':'Estás en',plan?'tu plaza.':paid?'habilitada.':done?'finalizada.':s.spot+'.')}
 <div className="floorLabel">PISO −1 <i/> SECTOR B</div>
 <div className="lot"><div className="floorEdge"/><div className="way">↓</div><div className="bays">{spots.map((spot,i)=>{const busy=!!occupied[spot],chosen=spot===s.spot;
 return <button key={spot} aria-label={'Plaza '+spot+(busy?' ocupada':chosen?' seleccionada':' disponible')} aria-pressed={chosen} disabled={busy||!plan} onClick={()=>update({spot})} className={'bay bay'+i+(chosen?' chosen':'')+(busy?' occupied':'')}>{busy||chosen&&active||chosen&&paid?<Car tone={busy?occupied[spot]:'night'} flip={i>=3}/>:null}{!busy&&<span>{chosen&&<Icon name="check" size={16}/>} {spot}</span>}</button>})}</div><div className="laneArrow">⟶</div></div>
 <div className="mapBottom">{plan&&<button className="backlink" onClick={()=>go('time')}>← Ajustar duración</button>}<div className="plazaInfo"><div><small>{plan?'PLAZA ELEGIDA':paid?'PAGO APROBADO':done?'ÚLTIMA PLAZA':'ESTADÍA ACTIVA'}</small><strong>{s.spot}</strong></div><div className="mapMeta"><Icon name={plan?'layers':'time'} size={15}/>{plan?'Piso −1':duration(s.mins)}</div></div>
 <Action light onClick={()=>plan?go('entry'):active?go('pay'):paid?leave():go('pay')}>{plan?'Confirmar plaza':active?'Revisar pago':paid?'Simular salida':'Ver comprobante'}</Action></div>
 </section>
 <section tabIndex="-1" id="pane-pay" className={panel('pay')} aria-label="Pago y comprobante">
 {top('Mi billetera','receipt',()=>M('history'),'Abrir historial')}{heading(done?'Tu':paid?'Pago':'Detalle',done?'comprobante.':paid?'aprobado.':'del pago.')}
 {done&&receipt?<div className="ticket"><div className="tick"><Icon name="check" size={26}/></div><small>ESTADÍA FINALIZADA</small><strong>{cash(receipt.total)}</strong><span>{receipt.plate} · {receipt.spot}</span><p>{duration(receipt.mins)} en Providencia Norte</p><div className="barcode"/></div>:<CardArt/>}
 <div className="payBottom">{!done&&<button className={'perk '+(s.perk?'redeemed':'')} onClick={()=>M('perk')}><Icon name="ticket"/><span>{s.perk?'Beneficio aplicado':'Beneficio del comercio'}</span><b>{s.perk?'✓':'−20 %'}</b></button>}
 <div className="summaryline"><span>Duración</span><b>{duration(s.mins)}</b></div>{s.perk&&<div className="summaryline"><span>Descuento</span><b>−{cash(base-total)}</b></div>}<div className="total"><span>{done||paid?'Total pagado':'Total estimado'} <small>CLP</small></span><b>{cash(total)}</b></div>
 <Action disabled={plan} onClick={()=>done?reset():paid?go('map'):M('confirm')}>{done?'Nueva estadía':paid?'Ir a la salida':'Pagar '+cash(total)}</Action>{plan&&<small className="unlock">El pago se habilita al ingresar.</small>}</div>
 </section></main>
 <nav className="mobileNav" aria-label="Vistas de la aplicación">{[['time','time','Estadía'],['map','map','Plano'],['pay','card','Billetera']].map(([k,ic,n])=><button key={k} aria-current={view===k?'page':undefined} onClick={()=>go(k)}><Icon name={ic} size={18}/>{n}</button>)}</nav>
 <footer><span>ParkPoint <b> / </b> Involve</span><span>Santiago · Chile</span></footer>
 <div role="status" className={'toast '+(notice?'show':'')}>{notice}</div>
 <dialog ref={dialog} onCancel={()=>M('')} onClick={e=>{if(e.target===dialog.current)M('')}}><div className="sheet"><button className="dismiss" aria-label="Cerrar" onClick={()=>M('')}><Icon name="close"/></button>
 {modal==='menu'&&<><h2>ParkPoint</h2><p>Estacionamiento simulado en Santiago. Plazas, lectura de patente y pagos de muestra.</p><button className="sheetRow" onClick={()=>M('history')}>Mis comprobantes <Icon name="receipt"/></button><button className="sheetRow" onClick={()=>M('lot')}>Información del recinto <Icon name="pin"/></button></>}
 {modal==='vehicle'&&<><h2>Mi vehículo</h2><p>Usa la patente ficticia BBCC12 para probar el reconocimiento de entrada y salida.</p><div className="plateTag">{s.plate||'Sin registrar'}</div></>}
 {modal==='lot'&&<><h2>Providencia Norte</h2><p>Recinto de muestra en Santiago. Piso −1, sector B. Toca una plaza libre para elegirla antes de ingresar.</p><p>La cámara registra la patente al entrar. Al salir, una segunda lectura comprueba el pago.</p></>}
 {modal==='perk'&&<><div className="perkIcon"><Icon name="gift" size={28}/></div><h2>Café del Parque</h2><p>Una compra en el café asociado descuenta el 20 % de tu estacionamiento. En esta demo puedes simular el canje durante tu estadía.</p><div className="summaryline"><span>Descuento de muestra</span><b>{cash(Math.round(base*.2))}</b></div><Action disabled={!active||s.perk} onClick={()=>{update({perk:true});M('');N('Beneficio aplicado al total.')}}>{s.perk?'Ya aplicado':active?'Simular canje':'Disponible al ingresar'}</Action></>}
 {modal==='confirm'&&<><h2>Confirmar pago</h2><p>Se simulará un cargo de {cash(total)} CLP a la tarjeta terminada en 4242.</p><Action onClick={()=>{M('');settle()}}>Confirmar simulación</Action><button className="sheetRow" onClick={()=>M('retry')}>Probar pago rechazado</button></>}
 {modal==='retry'&&<><h2>Pago rechazado</h2><p>Tu estadía sigue abierta. Puedes reintentar con la tarjeta de prueba.</p><Action onClick={()=>M('confirm')}>Reintentar pago</Action></>}
 {modal==='history'&&<><h2>Mis comprobantes</h2>{s.receipts.length?s.receipts.map(r=><div className="sheetRow" key={r.id}><span>{r.plate} · {r.spot}<small>{duration(r.mins)} · salida confirmada</small></span><b>{cash(r.total)}</b></div>):<p>Cuando termines tu primera estadía, aquí aparecerá el comprobante.</p>}</>}
 </div></dialog></div>
}
createRoot(document.getElementById('root')).render(<App/>);
if(import.meta.env.PROD&&'serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));

