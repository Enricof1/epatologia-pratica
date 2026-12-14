const EP = require('../site.js');
let n=0,f=0; const T=(c,m)=>{n++; if(!c){f++;console.log('FAIL',m)} else console.log('ok  ',m)};
// FIB-4 formula (Sterling 2006)
const v=EP.fib4(58,42,38,182); T(Math.abs(v-2.1713)<0.001,'formula: 58a AST42 ALT38 PLT182 = '+v.toFixed(4));
T(Math.abs(EP.fib4(70,30,25,200)-(70*30/(200*5)))<1e-12,'formula: 70a AST30 ALT25 PLT200 = 2,10');
T(EP.fib4(0,1,1,1)===null && EP.fib4(50,30,30,0)===null,'input mancanti/zero -> null');
// soglie EASL 2024: 1,3 fino a 65 anni compresi, 2,0 oltre i 65; 2,67 soglia alta
T(EP.fib4Read(1.29,50).level===0,'1,29 a 50a -> basso');
T(EP.fib4Read(1.30,50).level===1,'1,30 a 50a -> indeterminato (>=1,3)');
T(EP.fib4Read(2.67,50).level===1,'2,67 -> indeterminato (1,3-2,67)');
T(EP.fib4Read(2.671,50).level===2,'2,671 -> alto (>2,67)');
T(EP.fib4Read(1.5,65).level===1 && EP.fib4Read(1.5,65).low===1.3,'65 anni esatti -> soglia 1,3');
T(EP.fib4Read(1.5,66).level===0 && EP.fib4Read(1.5,66).low===2.0,'66 anni -> soglia 2,0, 1,5 = basso');
T(EP.fib4Read(1.99,70).level===0 && EP.fib4Read(2.0,70).level===1,'70a: 1,99 basso, 2,00 indeterminato');
T(EP.fib4Read(2.8,70).level===2,'70a: 2,8 alto');
T(EP.fib4Read(1.0,34).notes.length===1 && EP.fib4Read(1.0,35).notes.length===0,'nota sotto 35 anni');
// VCTE nel percorso MASLD
T(EP.vcteRead(7.9).level===0 && EP.vcteRead(8.0).level===1,'8,0 kPa -> invio (>=8)');
T(EP.vcteRead(11.9).level===1 && EP.vcteRead(12.0).level===2,'12,0 kPa -> F3 probabile');
T(EP.vcteRead(1.4)===null && EP.vcteRead(75.1)===null && EP.vcteRead(75)!==null,'range 1,5-75 kPa');
T(!/Baveno/.test(EP.vcteRead(9.9).notes.join(' ')) && /Baveno VIII/.test(EP.vcteRead(10).notes.join(' ')),'nota Baveno da 10 kPa');
// Baveno VIII
let b=EP.baveno(9.9,120,'va',NaN); T(b.cacld.level===0 && b.csph===null && b.endo===null,'LSM 9,9 -> cACLD esclusa, niente CSPH');
b=EP.baveno(10,200,'va',NaN); T(b.cacld.level===1,'LSM 10 -> cACLD sospetta');
b=EP.baveno(15,200,'va',NaN); T(b.cacld.level===1,'LSM 15 -> ancora sospetta (10-15)');
b=EP.baveno(15.1,200,'va',NaN); T(b.cacld.level===2,'LSM 15,1 -> molto probabile (>15)');
b=EP.baveno(15,150,'va',NaN); T(b.csph.title==='CSPH esclusa','LSM 15 + PLT 150 -> CSPH esclusa (<=15, >=150)');
b=EP.baveno(15,149,'va',NaN); T(b.csph.title==='Zona grigia','LSM 15 + PLT 149 -> grigia');
b=EP.baveno(15.1,200,'va',NaN); T(b.csph.title==='Zona grigia','LSM 15,1 + PLT 200 -> grigia');
b=EP.baveno(25,200,'va',NaN); T(b.csph.title==='CSPH presente','LSM 25 virale/alcolica -> CSPH');
b=EP.baveno(25,200,'mn',NaN); T(b.csph.title==='CSPH presente','LSM 25 MASLD BMI<30 -> CSPH');
b=EP.baveno(30,200,'mo',NaN); T(b.csph.title==='Zona grigia' && /obesit/.test(b.csph.text),'LSM 30 MASLD obesa -> grigia + ANTICIPATE-NASH');
b=EP.baveno(30,200,'alt',NaN); T(b.csph.title==='Zona grigia' && /validata solo/.test(b.csph.text),'LSM 30 altra eziologia -> grigia');
b=EP.baveno(18,120,'mo',56); T(b.csph.title==='CSPH presente','SSM 56 -> CSPH (>55)');
b=EP.baveno(18,120,'mo',55); T(b.csph.title==='Zona grigia','SSM 55 -> non basta (>55)');
b=EP.baveno(12,160,'va',60); T(b.csph.title==='Test discordanti','esclusa da LSM/PLT ma SSM >55 -> discordanti');
// endoscopia
b=EP.baveno(19.9,150,'va',NaN); T(b.endo.level===0,'LSM 19,9 + PLT 150 -> endoscopia evitabile (<20, >=150)');
b=EP.baveno(20,150,'va',NaN); T(b.endo.level===2,'LSM 20 -> endoscopia indicata');
b=EP.baveno(19,149,'va',NaN); T(b.endo.level===2,'PLT 149 -> endoscopia indicata');
b=EP.baveno(22,120,'va',39); T(b.endo.level===0,'SSM 39 -> endoscopia evitabile (<40)');
b=EP.baveno(22,120,'va',40); T(b.endo.title==='Endoscopia di screening indicata','SSM 40 -> non evitabile');
b=EP.baveno(26,120,'va',NaN); T(b.endo.title==='Indicato il beta-bloccante non selettivo','CSPH presente -> NSBB');
b=EP.baveno(1.4,200,'va',NaN); T(b===null,'LSM fuori range -> null');
console.log(`\n${n-f}/${n} test superati`);
// ramo < 8 kPa della fig. 2 EASL 2024
T(/entro 1 anno/.test(EP.vcteRead(7.9).next) && /1–3 anni/.test(EP.vcteRead(7.9).next) && /elastografia/.test(EP.vcteRead(7.9).next),'LSM < 8: comorbidità + FIB-4 entro 1 anno, poi 1-3 anni o nuova VCTE');
T(/epatologo/.test(EP.vcteRead(8).next) && /epatologo/.test(EP.fib4Read(3,50).next),'LSM >= 8 e FIB-4 > 2,67: epatologo');
T(/entro 1 anno/.test(EP.fib4Read(2,50).next) && /VCTE/.test(EP.fib4Read(2,50).next),'FIB-4 1,3-2,67: due strade');
T(/1–3 anni/.test(EP.fib4Read(1,50).next),'FIB-4 < 1,3: ogni 1-3 anni');
console.log(`\n${n-f}/${n} test superati (con il ramo < 8 kPa)`);
// guida EASL-EASD-EASO 2026 (terapia MASH)
const tn=x=>EP.vcteRead(x).notes.join(' ');
T(!/Terapia della MASH/.test(tn(9.9)),'LSM 9,9: nessuna nota terapia');
T(/candidabile/.test(tn(10)) && /candidabile/.test(tn(15)),'LSM 10 e 15: candidabile');
T(/escludi prima la cirrosi/.test(tn(15.1)) && /escludi prima la cirrosi/.test(tn(20)),'LSM 15,1-20: escludi cirrosi');
T(/confermata la cirrosi/.test(tn(20.1)),'LSM > 20: conferma cirrosi');
T(/più basso dei due/.test(tn(8)),'conferma con il valore più basso');
console.log(`\n${n-f}/${n} test superati (con la guida 2026)`);
