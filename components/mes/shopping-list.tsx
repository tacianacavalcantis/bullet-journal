"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  addShoppingItem,
  clearBoughtShoppingItems,
  deleteShoppingItem,
  toggleShoppingItem,
} from "@/app/(app)/mes/actions";
import { ConfirmDialog } from "@/components/ui/modal";
import { IconCheck, IconPlus, IconTrash } from "@/components/ui/icons";
import {
  ghostIconButtonClass,
  inputClass,
  primaryButtonClass,
} from "@/components/ui/styles";
import type { ShoppingItem } from "@/lib/mes/types";

interface ShoppingListProps {
  items: ShoppingItem[];
  mes: number;
  ano: number;
  monthLabel: string;
}

export function ShoppingList({
  items,
  mes,
  ano,
  monthLabel,
}: ShoppingListProps) {
  const [descricao, setDescricao] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [isAdding, startAddTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [, startItemTransition] = useTransition();
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearError, setClearError] = useState<string | null>(null);
  const [isClearing, startClearTransition] = useTransition();

  const boughtCount = items.filter((item) => item.comprada).length;
  const pendingCount = items.length - boughtCount;
  const ordered = [...items].sort(
    (a, b) => Number(a.comprada) - Number(b.comprada),
  );

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = descricao.trim();
    if (!value) {
      setAddError("Escreva o item antes de adicionar.");
      return;
    }
    setAddError(null);
    startAddTransition(async () => {
      const result = await addShoppingItem({
        descricao: value,
        mes,
        ano,
      });
      if (result.ok) {
        setDescricao("");
      } else {
        setAddError(result.error);
      }
    });
  }

  function handleToggle(item: ShoppingItem) {
    setPendingId(item.id);
    setListError(null);
    startItemTransition(async () => {
      const result = await toggleShoppingItem(item.id, !item.comprada);
      setPendingId(null);
      if (!result.ok) setListError(result.error);
    });
  }

  function handleDelete(item: ShoppingItem) {
    setPendingId(item.id);
    setListError(null);
    startItemTransition(async () => {
      const result = await deleteShoppingItem(item.id);
      setPendingId(null);
      if (!result.ok) setListError(result.error);
    });
  }

  function handleClearBought() {
    setClearError(null);
    startClearTransition(async () => {
      const result = await clearBoughtShoppingItems(mes, ano);
      if (result.ok) {
        setConfirmClear(false);
      } else {
        setClearError(result.error);
      }
    });
  }

  return (
    <section className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-serif text-xl text-foreground sm:text-2xl">
            Lista de compras
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Itens de {monthLabel}. Marque o que já comprou para riscar da lista.
          </p>
        </div>
        {items.length > 0 ? (
          <span className="w-fit shrink-0 rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-muted-foreground">
            {pendingCount} {pendingCount === 1 ? "pendente" : "pendentes"} ·{" "}
            {boughtCount} {boughtCount === 1 ? "comprado" : "comprados"}
          </span>
        ) : null}
      </div>

      <form onSubmit={handleAdd} className="mt-4 flex gap-2">
        <input
          type="text"
          value={descricao}
          onChange={(event) => setDescricao(event.target.value)}
          placeholder="Adicionar item (ex.: arroz, sabonete, café)"
          maxLength={120}
          aria-label="Novo item da lista de compras"
          className={`${inputClass} flex-1`}
        />
        <button type="submit" disabled={isAdding} className={primaryButtonClass}>
          <IconPlus />
          <span className="hidden sm:inline">
            {isAdding ? "Adicionando..." : "Adicionar"}
          </span>
          <span className="sm:hidden">{isAdding ? "..." : "Add"}</span>
        </button>
      </form>

      {addError ? (
        <p
          role="alert"
          className="mt-2 rounded-xl border border-[#e4b8b4] bg-[#fbefee] px-3 py-2 text-xs text-[#9c3a35]"
        >
          {addError}
        </p>
      ) : null}

      {listError ? (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-[#e4b8b4] bg-[#fbefee] px-3 py-2 text-xs text-[#9c3a35]"
        >
          {listError}
        </p>
      ) : null}

      {items.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-background/50 px-4 py-8 text-center">
          <p className="text-sm font-medium text-foreground">
            Sua lista está vazia
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Adicione os itens de compra do mês acima.
          </p>
        </div>
      ) : (
        <>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {ordered.map((item) => {
              const pending = pendingId === item.id;
              return (
                <li
                  key={item.id}
                  className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition ${
                    item.comprada
                      ? "border-border/70 bg-background/30"
                      : "border-border bg-background/60"
                  } ${pending ? "opacity-60" : ""}`}
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={item.comprada}
                    aria-label={
                      item.comprada
                        ? `Desmarcar ${item.descricao}`
                        : `Marcar ${item.descricao} como comprado`
                    }
                    disabled={pending}
                    onClick={() => handleToggle(item)}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      item.comprada
                        ? "border-transparent bg-[#6b9b73] text-white"
                        : "border-border bg-card text-transparent hover:border-[#8b4a6b]"
                    }`}
                  >
                    <IconCheck className="h-3.5 w-3.5" />
                  </button>
                  <span
                    className={`min-w-0 flex-1 break-words text-sm ${
                      item.comprada
                        ? "text-muted-foreground line-through decoration-muted-foreground/60"
                        : "text-foreground"
                    }`}
                  >
                    {item.descricao}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    disabled={pending}
                    aria-label={`Excluir item ${item.descricao}`}
                    className={`${ghostIconButtonClass} h-7 w-7`}
                  >
                    <IconTrash className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>

          {boughtCount > 0 ? (
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setClearError(null);
                  setConfirmClear(true);
                }}
                className="text-xs font-medium text-muted-foreground underline-offset-2 transition hover:text-foreground hover:underline"
              >
                Limpar itens comprados ({boughtCount})
              </button>
            </div>
          ) : null}
        </>
      )}

      <ConfirmDialog
        open={confirmClear}
        onClose={() => {
          if (!isClearing) {
            setConfirmClear(false);
            setClearError(null);
          }
        }}
        title="Limpar itens comprados"
        description={
          <>
            <p>
              {boughtCount}{" "}
              {boughtCount === 1
                ? "item comprado será removido"
                : "itens comprados serão removidos"}{" "}
              da lista de {monthLabel}. Os itens pendentes serão mantidos.
            </p>
            {clearError ? (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-[#e4b8b4] bg-[#fbefee] px-3 py-2 text-xs text-[#9c3a35]"
              >
                {clearError}
              </p>
            ) : null}
          </>
        }
        confirmLabel="Limpar comprados"
        pending={isClearing}
        onConfirm={handleClearBought}
      />
    </section>
  );
}
