import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Printer, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { inferTipoOrdem } from '@/components/producao/NumeroOpColorido';

// A impressora Zebra imprime em Code Page 850 (^CI2). Os acentos são enviados
// em hexadecimal (_XX) com o comando ^FH, então ç, ã, õ, é etc. saem corretos.
const MAPA_CP850 = {
  'Ç': '80', 'ü': '81', 'é': '82', 'â': '83', 'ä': '84', 'à': '85', 'å': '86', 'ç': '87',
  'ê': '88', 'ë': '89', 'è': '8A', 'ï': '8B', 'î': '8C', 'ì': '8D', 'Ä': '8E', 'Å': '8F',
  'É': '90', 'æ': '91', 'Æ': '92', 'ô': '93', 'ö': '94', 'ò': '95', 'û': '96', 'ù': '97',
  'ÿ': '98', 'Ö': '99', 'Ü': '9A', 'ø': '9B', '£': '9C', 'Ø': '9D', '×': '9E', 'ƒ': '9F',
  'á': 'A0', 'í': 'A1', 'ó': 'A2', 'ú': 'A3', 'ñ': 'A4', 'Ñ': 'A5', 'ª': 'A6', 'º': 'A7',
  '¿': 'A8', '®': 'A9', '¬': 'AA', '½': 'AB', '¼': 'AC', '¡': 'AD', '«': 'AE', '»': 'AF',
  'Á': 'B5', 'Â': 'B6', 'À': 'B7', '©': 'B8', 'ã': 'C6', 'Ã': 'C7', 'Ê': 'D2', 'Ë': 'D3',
  'È': 'D4', 'Í': 'D6', 'Î': 'D7', 'Ï': 'D8', 'Ì': 'DE', 'Ó': 'E0', 'Ô': 'E2', 'Ò': 'E3',
  'õ': 'E4', 'Õ': 'E5', 'Ú': 'E9', 'Û': 'EA', 'Ù': 'EB',
};

export function codificarZPL(texto) {
  if (texto === undefined || texto === null) return '';
  return String(texto)
    .split('')
    .map((ch) => {
      if (ch === '_') return '_5F';
      const hex = MAPA_CP850[ch];
      return hex ? `_${hex}` : ch;
    })
    .join('');
}

export function gerarZPL(item) {
  const numeroOP = codificarZPL(item.numero_op || '-');
  const descricao = codificarZPL((item.descricao || '-').substring(0, 45));
  const codigoGA = codificarZPL(item.codigo_ga || '-');
  const equipamento = codificarZPL((item.equipamento_principal || '-').substring(0, 20));
  const peso = item.peso ? `${item.peso}` : '-';

  const agora = new Date();
  const pad = n => String(n).padStart(2, '0');
  const dataHora = `${pad(agora.getDate())}/${pad(agora.getMonth()+1)}/${agora.getFullYear()} ${pad(agora.getHours())}:${pad(agora.getMinutes())}:${pad(agora.getSeconds())}`;

  const logoGNA = `^FO14,16^GFA,3780,3780,45,,,,,,,,,L07OFO0JFEP07JF8M0OFE00JF007FFC01FF007E,K07QF8M0KFP07JF8M0PF00JF807FFC01FF807E,J03SFM0KF8O07JF8L01PF007IF803FFE01FF803F,J0TFEL0KFCO07JF8L01PF807IFC03FFE00FF803F,I03UF8K0KFEO07JF8L01PF803IFC01IF00FFC03F,I0VFCK0LFO07JF8L03PF803IFC01IF007FC01F8,001WFK0LF8N07JF800DC003PFC03IFE01IF007FC01F8,003WF8J0LFCN07JF8L07PFC01IFE00IF807FE01F8,007WFCJ0LFEN07JF8L07PFC01IFE00IF803FE00FC,00XFEJ0MFN07JF8L07PFE01JF00IF803FF00FC,01XFEJ0MF8M07JF8L0QFE00JF007FFC03FF007E,03YFJ0MFCM07JF8L0QFE00JF007FFC01FF007E,03YF8I0MFEM07JF8L0RF007IF803FFC01FF807E,07YF8I0NFM07JF8K01RF007IF803FFE01FF803F,07YFCI0NF8L07JF8K01RF807IFC03FFE00FF803F,0gFCI0NFCL07JF8K03RF803IFC01IF00FFC03F,0gFCI0NFEL07JF8K03RF803IFC01IF007FC01F8,1MFCK07LFEI0OFL07JF8K03JFE00KFC03IFE01IF007FC01F8,1LF8M07KFEI0OF8K07JF8K07JFE007JFC01IFE00IF807FE00FC,3KFEN01KFEI0OFCK07JF8K07JFE007JFC01IFE00IF803FE00FC,3KFCO0KFEI0OFEK07JF8K07JFC007JFE00JF00IF803FF00FC,3KF8O07JFEI0PFK07JF8K0KFC003JFE00JF007FFC03FF007E,7KFP03KFI0PF8J07JF8K0KFC003KF00JF807FFC01FF007E,7KFP03KFI0PFCJ07JF8K0KF8003KF007IF803FFE01FF807E,7JFEP01KFI0PFEJ07JF8J01KF8001KF007IF803FFE00FF803F,7JFEP01KFI0QFJ07JF8J01KFI01KF807IFC03FFE00FF803F,7JFCP01KFI0QF8I07JF8J03KFI01KF803IFC01IF00FFC03F8,KFCY0KF7KFCI07JF8J03KFJ0KF803IFC01IF007FC01F8,KFCY0KF3KFEI07JF8J03JFEJ0KFC03IFE01IF007FE01F8,KFCY0KF1LFI07JF8J07JFEJ07JFC01IFE00IF807FE00FC,KFCY0KF0LF8007JF8J07JFCJ07JFE01JF00IF803FE00FC,KF8K03PFI0KF07KFC007JF8J07JFCJ07JFE00JF007FFC03FF00FC,KF8K03PFI0KF03KFE007JF8J0KFCJ03JFE00JF007FFC01FF007E,KF8K03PFI0KF01LF007JF8J0KF8J03KF00JF807FFC01FF007E,KF8K03PFI0KF00LF807JF8I01KF8J03KF007IF803FFE01FF807E,KF8K03PFI0KF007KFC07JF8I01KF8J01KF007IF803FFE00FF803F,KF8K03PFI0KF003KFE07JF8I01KFK01KF807IFC03FFE00FFC03F,KF8K03PFI0KF001LF07JF8I03KFL0KF803IFC01IF00FFC01F8,KF8K03PFI0KFI0LF87JF8I03JFEL0KFC03IFC01IF007FC01F8,KF8K03PFI0KFI07KFC7JF8I03JFEL0KFC01IFE00IF007FE01F8,KF8K03PFI0KFI03KFE7JF8I07JFEL07JFC01IFE00IF803FE00FC,KF8K03PFI0KFI01LF7JF8I07VFE01JF00IF803FE00FC,KFCK03PFI0KFJ0QF8I0WFE00JF007FFC03FF00FC,KFCK03PFI0KFJ07PF8I0WFE00JF007FFC01FF007E,KFCK03PFI0KFJ03PF8I0XF00JF807FFC01FF807E,7JFCP01KFI0KFJ01PF8001XF007IF803FFE01FF803F,7JFEP01KFI0KFK0PF8001XF007IF803FFE00FF803F,7JFEP01KFI0KFK07OF8001XF803IFC03FFE00FFC03F,7KFP01KFI0KFK03OF8003XF803IFC01IF00FFC01F8,7KFP03KFI0KFK01OF8003XFC03IFE01IF007FC01F8,3KF8O03KFI0KFK01OF8003XFC01IFE00IF807FE01F8,3KFCO07KFI0KFL0OF8007XFC01IFE00IF803FE00FC,3KFEO0LFI0KFL07NF8007XFE01JF00IF803FE00FC,1LFN03LFI0KFL03NF800YFE00JF007FFC03FF00FE,1LFEM0MFI0KFL01NF800YFE00JF007FFC01FF007E,1gGFI0KFM07MF800gF00JF807FFC01FF807E,0gGFI0KFM03MF801gF007IF803FFE01FF803F,0gGFI0KFM03MF801KF8N01KF807IFC03FFE00FF803F,07gFI0KFM01MF801KFO01KF803IFC01IF00FFC03F,03gFI0KFN0MF803KFP0KF803IFC01IF007FC01F8003gFI0KFN07LF803JFEP0KFC03IFE01IF007FC01F8001gFI0KFN03LF807JFEP0KFC01IFE00IF807FE01FC000gFI0KFN01LF807JFEP07JFC01IFE00IF803FE00FC0007TFE7IFI0KFO0LF807JFCP07JFE01JF00IF803FF00FC0003TFC7IFI0KFO07KF80KFCP03JFE00JF007FFC03FF007E0001TF87IFI0KFO03KF80KFCP03KF00JF807FFC01FF007E0I0SFE07IFI0KFO01KF80KF8P03KF007IF803FFC01FF807E0I03RFC07IFI0KFP0KF81KF8P01KF007IF803FFE00FF803F0I01RF007IFI0KFP07JF81KFQ01KF807IFC03FFE00FF803F0J07PFC007IFI0KFP03JF83KFQ01KF803IFC01IF00FFC03F0K0PFI07IFI0KFP01JF83KFR0KF803IFC01IF007FC01F8L0NFJ07IFI0KFQ0JF83JFER0KFC03IFE01IF007FE01F8,,,,^FS`;

  // O comprimento da etiqueta (^LL) NÃO é declarado de propósito: em modo de
  // etiquetas com intervalos (^MNY) a impressora usa o comprimento calibrado
  // (etiqueta + intervalo) e para no início da próxima. Declarar um passo menor
  // que o real fazia a impressora avançar além da fenda e consumir uma etiqueta.
  return `^XA
^CI2
^LH0,0
^LT0
^PW800
^MNY
^MMT
^LS0

^FO10,10^GB774,377,4^FS

^FO10,10^GB374,100,4^FS
${logoGNA}

${(inferTipoOrdem(item.numero_op || '-') === 'or' || inferTipoOrdem(item.numero_op || '-') === 'of')
  ? `^FO384,10^GB400,100,100^FS
^FO384,28^A0N,48,52^FB400,1,0,C,0^FR^FH^FD${numeroOP}^FS`
  : `^FO384,10^GB400,100,4^FS
^FO394,22^A0N,48,52^FH^FD${numeroOP}^FS`}

^FO10,110^GB774,4,4^FS
^FO10,110^GB774,160,4^FS
^FO20,125^A0N,42,44^FB760,2,0,L,0^FH^FD${descricao}^FS

^FO10,270^GB774,4,4^FS
^FO10,270^GB254,70,4^FS
^FO270,270^GB254,70,4^FS
^FO524,270^GB260,70,4^FS

^FO20,285^A0N,35,36^FB240,1,0,L,0^FH^FD${equipamento}^FS
^FO280,285^A0N,35,36^FB240,1,0,L,0^FH^FD${codigoGA}^FS
^FO535,285^A0N,35,36^FB245,1,0,L,0^FH^FDPeso:${peso}^FS

^FO10,340^GB774,4,4^FS
^FO20,350^A0N,28,28^FDImpresso: ${dataHora}^FS

^XZ`;
}

// O Zebra BrowserPrint roda no computador do usuário. Testamos HTTPS (9101) e HTTP (9100)
// em localhost e 127.0.0.1, porque páginas publicadas em HTTPS podem bloquear o HTTP.
const BROWSERPRINT_ENDPOINTS = [
  'https://localhost:9101',
  'http://localhost:9100',
  'http://127.0.0.1:9100',
];

async function buscarImpressora() {
  let respondeuSemImpressora = false;

  for (const base of BROWSERPRINT_ENDPOINTS) {
    try {
      const res = await fetch(`${base}/available`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!res.ok) continue;

      const data = await res.json();
      const lista = Array.isArray(data?.printer) ? data.printer : data?.printer ? [data.printer] : [];

      if (lista.length > 0) return { base, impressora: lista[0] };
      respondeuSemImpressora = true;
    } catch (err) {
      // endpoint indisponível: tenta o próximo
    }
  }

  if (respondeuSemImpressora) {
    throw new Error('Nenhuma impressora Zebra encontrada. Verifique se a impressora está ligada e conectada (USB ou rede).');
  }

  throw new Error('Zebra BrowserPrint não encontrado. Abra o aplicativo BrowserPrint neste computador e tente novamente.');
}

export async function imprimirViaBrowserPrint(zpl) {
  const { base, impressora } = await buscarImpressora();

  const printRes = await fetch(`${base}/write`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      device: impressora,
      data: zpl,
    }),
  });

  if (!printRes.ok) {
    let detalhe = '';
    try {
      const texto = await printRes.text();
      if (texto) detalhe = ` ${texto.slice(0, 160)}`;
    } catch (err) {
      // sem detalhe adicional
    }
    throw new Error(`Erro ao enviar os dados para a impressora.${detalhe}`);
  }
}

export default function ImprimirEtiquetaZebra({ item, onImprimir }) {
  const [loading, setLoading] = useState(false);

  const handleImprimir = async (e) => {
    e.stopPropagation();
    setLoading(true);
    try {
      const zpl = gerarZPL(item);
      await imprimirViaBrowserPrint(zpl);
      toast.success('Etiqueta enviada para impressão!');
      if (onImprimir) await onImprimir(item);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Erro ao imprimir etiqueta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleImprimir}
      disabled={loading}
      className="text-slate-600 hover:text-slate-800 hover:bg-slate-100 border-slate-200"
      title="Imprimir etiqueta Zebra"
    >
      {loading ? (
        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
      ) : (
        <Printer className="w-3 h-3 mr-1" />
      )}
      Etiqueta
    </Button>
  );
}