import React from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Printer, Loader2 } from 'lucide-react';

function Linha({ rotulo, valor }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 border-b border-slate-100 last:border-0">
      <span className="text-xs font-medium uppercase tracking-wide text-slate-500">{rotulo}</span>
      <span className="text-sm text-slate-800 text-right break-words">{valor || '-'}</span>
    </div>
  );
}

export default function ConfirmarEtiquetaDialog({ open, onOpenChange, dados, onConfirmar, loading }) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar impressão da etiqueta</AlertDialogTitle>
          <AlertDialogDescription>
            Confira as informações abaixo. A etiqueta será enviada para a impressora Zebra.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="mt-2">
          <Linha rotulo="Descrição" valor={dados?.descricao} />
          <Linha rotulo="Código GA" valor={dados?.codigo_ga} />
          <Linha rotulo="Equipamento" valor={dados?.equipamento} />
          <Linha rotulo="Peso" valor={dados?.peso ? `${dados.peso} kg` : 'não informado'} />
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={(e) => { e.preventDefault(); onConfirmar(); }} disabled={loading}>
            {loading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Printer className="w-4 h-4 mr-2" />
            )}
            Gerar etiqueta
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}