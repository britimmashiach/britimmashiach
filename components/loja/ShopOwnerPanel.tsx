'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Upload } from 'lucide-react'
import {
  createShopOwnerProductAction,
  updateShopOwnerDescriptionAction,
  updateShopOwnerNameAction,
  updateShopOwnerPriceAction,
  uploadShopOwnerImageAction,
  type ShopCategoryChoice,
  type ShopOwnerProduct,
} from '@/app/loja/painel/actions'

function reais(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function parseReais(value: string): number {
  const normalized = value.replace(/\./g, '').replace(',', '.').trim()
  const n = Number(normalized)
  return Number.isFinite(n) ? Math.round(n * 100) : NaN
}

const fieldClass =
  'mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/30'

export function ShopOwnerPanel({
  products,
  categories,
}: {
  products: ShopOwnerProduct[]
  categories: ShopCategoryChoice[]
}) {
  const router = useRouter()
  const groups = useMemo(() => {
    const order: string[] = []
    const map = new Map<string, Map<string, ShopOwnerProduct[]>>()
    for (const product of products) {
      const parent = product.parent_category || product.category
      if (!map.has(parent)) {
        map.set(parent, new Map())
        order.push(parent)
      }
      const children = map.get(parent)!
      if (!children.has(product.category)) children.set(product.category, [])
      children.get(product.category)!.push(product)
    }
    return order.map((parent) => ({
      parent,
      sections: [...(map.get(parent)?.entries() ?? [])].map(([name, items]) => ({ name, items })),
    }))
  }, [products])

  const [prices, setPrices] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, reais(p.price_cents)])),
  )
  const [names, setNames] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.name])),
  )
  const [descriptions, setDescriptions] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.description ?? ''])),
  )
  const [busy, setBusy] = useState<string | null>(null)
  const [newName, setNewName] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newPrice, setNewPrice] = useState('')
  const [parentId, setParentId] = useState(categories[0]?.id ?? '')
  const selectedParent = categories.find((category) => category.id === parentId) ?? categories[0]
  const [childId, setChildId] = useState(selectedParent?.children[0]?.id ?? '')
  const [adding, setAdding] = useState(false)

  async function save(product: ShopOwnerProduct) {
    const name = (names[product.id] ?? '').trim()
    const description = (descriptions[product.id] ?? '').trim()
    const cents = parseReais(prices[product.id] ?? '')
    if (!name) {
      toast.error('Nome', { description: 'Escreva o nome do produto.' })
      return
    }
    if (Number.isNaN(cents)) {
      toast.error('Preço', { description: 'Use um valor como 45,00.' })
      return
    }

    setBusy(product.id)
    try {
      if (name !== product.name) {
        const named = await updateShopOwnerNameAction(product.id, name)
        if (!named.ok) {
          toast.error('Nome', { description: named.message })
          return
        }
      }
      if (description !== (product.description ?? '').trim()) {
        const described = await updateShopOwnerDescriptionAction(product.id, description)
        if (!described.ok) {
          toast.error('Descrição', { description: described.message })
          return
        }
      }
      if (cents !== product.price_cents) {
        const priced = await updateShopOwnerPriceAction(product.id, cents)
        if (!priced.ok) {
          toast.error('Preço', { description: priced.message })
          return
        }
      }
      toast.success('Produto salvo', { description: name })
      router.refresh()
    } finally {
      setBusy(null)
    }
  }

  async function onImage(product: ShopOwnerProduct, file: File | undefined) {
    if (!file) return
    setBusy(product.id)
    try {
      const fd = new FormData()
      fd.set('file', file)
      const result = await uploadShopOwnerImageAction(product.id, fd)
      if (!result.ok) {
        toast.error('Imagem', { description: result.message })
        return
      }
      toast.success('Imagem atualizada', { description: product.name })
      router.refresh()
    } finally {
      setBusy(null)
    }
  }

  async function addProduct() {
    const cents = parseReais(newPrice)
    if (!newName.trim()) {
      toast.error('Produto', { description: 'Escreva o nome.' })
      return
    }
    if (Number.isNaN(cents)) {
      toast.error('Produto', { description: 'Use um preço como 45,00.' })
      return
    }
    const categoryId = selectedParent?.children.length ? childId : selectedParent?.id
    if (!categoryId) {
      toast.error('Produto', { description: 'Escolha uma categoria que já existe.' })
      return
    }

    setAdding(true)
    try {
      const result = await createShopOwnerProductAction({
        name: newName,
        description: newDescription,
        priceCents: cents,
        categoryId,
      })
      if (!result.ok) {
        toast.error('Produto', { description: result.message })
        return
      }
      toast.success('Produto incluído', { description: 'Agora envie a foto no cartão dele.' })
      setNewName('')
      setNewDescription('')
      setNewPrice('')
      router.refresh()
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="space-y-8">
      {categories.length === 0 ? (
        <p className="text-sm font-inter text-warmgray-600 dark:text-warmgray-400">
          Ainda não há categoria cadastrada. Peça ao administrador para criar a primeira. Depois você inclui os produtos aqui.
        </p>
      ) : (
        <form
          className="glass-card p-4 sm:p-5 space-y-3"
          onSubmit={(event) => {
            event.preventDefault()
            void addProduct()
          }}
        >
          <h2 className="font-cinzel text-lg text-petroleum-800 dark:text-parchment-100">Incluir produto</h2>
          <p className="text-xs font-inter text-warmgray-500">
            Escolha uma categoria que já existe. Não há campo para criar categoria nova. A foto é enviada depois, no cartão do produto.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-inter text-foreground">
              Nome
              <input
                type="text"
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                className={fieldClass}
                maxLength={120}
              />
            </label>
            <label className="block text-sm font-inter text-foreground sm:col-span-2">
              Descrição
              <textarea
                value={newDescription}
                onChange={(event) => setNewDescription(event.target.value)}
                className={`${fieldClass} min-h-24 resize-y`}
                maxLength={2000}
                placeholder="Detalhes do produto, como aroma, tamanho e modo de usar."
              />
            </label>
            <label className="block text-sm font-inter text-foreground">
              Preço em reais
              <input
                type="text"
                inputMode="decimal"
                value={newPrice}
                onChange={(event) => setNewPrice(event.target.value)}
                className={fieldClass}
                placeholder="45,00"
              />
            </label>
            <label className="block text-sm font-inter text-foreground">
              Categoria
              <select
                value={selectedParent?.id ?? ''}
                onChange={(event) => {
                  const next = categories.find((category) => category.id === event.target.value)
                  setParentId(event.target.value)
                  setChildId(next?.children[0]?.id ?? '')
                }}
                className={fieldClass}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            {selectedParent && selectedParent.children.length > 0 && (
              <label className="block text-sm font-inter text-foreground">
                Subcategoria
                <select
                  value={childId}
                  onChange={(event) => setChildId(event.target.value)}
                  className={fieldClass}
                >
                  {selectedParent.children.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <button
            type="submit"
            disabled={adding}
            className="rounded-lg bg-petroleum-800 px-4 py-2 text-sm font-inter text-parchment-100 disabled:opacity-60"
          >
            {adding ? 'Incluindo…' : 'Adicionar produto'}
          </button>
        </form>
      )}

      {groups.map((group) => (
        <section key={group.parent} className="space-y-4">
          <h2 className="font-cinzel text-xl text-petroleum-800 dark:text-parchment-100">{group.parent}</h2>
          {group.sections.map((section) => (
            <div key={section.name} className="space-y-3">
              {section.name !== group.parent && (
                <h3 className="font-inter text-sm font-semibold uppercase tracking-wide text-cyan-800 dark:text-cyan-300">
                  {section.name}
                </h3>
              )}
          <ul className="space-y-4">
            {section.items.map((product) => {
                const locked = busy === product.id
                return (
                  <li key={product.id} className="glass-card p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <div className="h-28 w-full sm:w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {product.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={product.image_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs font-inter text-warmgray-500">
                            Sem foto
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-3">
                        <p className="text-xs font-inter text-warmgray-500">
                          {product.is_active ? product.category : `${product.category} · oculto na vitrine`}
                        </p>
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                          <label className="block flex-1 text-sm font-inter text-foreground">
                            Nome
                            <input
                              type="text"
                              value={names[product.id] ?? product.name}
                              onChange={(event) =>
                                setNames((prev) => ({ ...prev, [product.id]: event.target.value }))
                              }
                              className={fieldClass}
                              maxLength={120}
                              aria-label={`Nome de ${product.name}`}
                            />
                          </label>
                          <label className="block text-sm font-inter text-foreground">
                            Preço em reais
                            <input
                              type="text"
                              inputMode="decimal"
                              value={prices[product.id] ?? ''}
                              onChange={(event) =>
                                setPrices((prev) => ({ ...prev, [product.id]: event.target.value }))
                              }
                              className={`${fieldClass} sm:w-40`}
                              aria-label={`Preço de ${product.name}`}
                            />
                          </label>
                        </div>
                        <label className="block text-sm font-inter text-foreground">
                          Descrição
                          <textarea
                            value={descriptions[product.id] ?? ''}
                            onChange={(event) =>
                              setDescriptions((prev) => ({ ...prev, [product.id]: event.target.value }))
                            }
                            className={`${fieldClass} min-h-24 resize-y`}
                            maxLength={2000}
                            aria-label={`Descrição de ${product.name}`}
                            placeholder="Detalhes do produto, como aroma, tamanho e modo de usar."
                          />
                        </label>
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <button
                            type="button"
                            disabled={locked}
                            onClick={() => void save(product)}
                            className="rounded-lg bg-petroleum-800 px-4 py-2 text-sm font-inter text-parchment-100 disabled:opacity-60"
                          >
                            Salvar
                          </button>
                          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-inter hover:bg-muted">
                            <Upload className="h-4 w-4" aria-hidden="true" />
                            {locked ? 'Enviando…' : 'Enviar foto'}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                              className="sr-only"
                              disabled={locked}
                              aria-label={`Foto de ${product.name}`}
                              onChange={(event) => {
                                const file = event.target.files?.[0]
                                event.target.value = ''
                                void onImage(product, file)
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
          </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}
