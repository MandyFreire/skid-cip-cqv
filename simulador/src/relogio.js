// Converte o pulso de 100 ms em passos de processo de 0,5 s, conforme a aceleração.
// O laço Controle > Intertravamentos > Planta só recebe um novo pulso depois de terminar o anterior.
const DT = 0.5;
if (msg.retorno) {
    msg.passos -= 1;
    if (msg.passos > 0) return { passos: msg.passos };
    context.set('ocupado', false);
    return null;
}
let divida = (context.get('divida') || 0) + 0.1 * global.get('aceleracao');
if (context.get('ocupado')) { context.set('divida', Math.min(divida, 60)); return null; }
const passos = Math.floor(divida / DT);
context.set('divida', divida - passos * DT);
if (passos < 1) return null;
context.set('ocupado', true);
return { passos };
