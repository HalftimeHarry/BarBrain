export type InventoryBar = {
  id: string;
  name: string;
};

export type InventoryItem = {
  id: string;
  name: string;
  category: string;
  unit: string;
};

export type InventoryStockRecord = {
  barId: string;
  itemId: string;
  onHand: number;
  par: number;
};

export type InventoryTransactionType = 'restock' | 'issue' | 'transfer';

export type InventoryTransaction = {
  id: string;
  type: InventoryTransactionType;
  itemId: string;
  quantity: number;
  fromBarId?: string;
  toBarId?: string;
  createdAt: string;
};

export type InventorySnapshot = {
  bars: InventoryBar[];
  items: InventoryItem[];
  stock: InventoryStockRecord[];
  transactions: InventoryTransaction[];
};

export class InventoryParSystem {
  constructor(private state: InventorySnapshot) {}

  static fromSnapshot(snapshot: InventorySnapshot) {
    return new InventoryParSystem({
      bars: [...snapshot.bars],
      items: [...snapshot.items],
      stock: snapshot.stock.map((record) => ({ ...record })),
      transactions: snapshot.transactions.map((transaction) => ({ ...transaction }))
    });
  }

  toSnapshot(): InventorySnapshot {
    return {
      bars: [...this.state.bars],
      items: [...this.state.items],
      stock: this.state.stock.map((record) => ({ ...record })),
      transactions: this.state.transactions.map((transaction) => ({ ...transaction }))
    };
  }

  getBars() {
    return [...this.state.bars];
  }

  getItems() {
    return [...this.state.items];
  }

  getTransactions(limit = 30) {
    return [...this.state.transactions].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
  }

  setPar(barId: string, itemId: string, par: number) {
    const record = this.ensureRecord(barId, itemId);
    record.par = Math.max(0, Math.round(par));
  }

  restock(barId: string, itemId: string, quantity: number) {
    const qty = this.normalizeQuantity(quantity);
    const record = this.ensureRecord(barId, itemId);
    record.onHand += qty;
    this.pushTransaction({ type: 'restock', itemId, quantity: qty, toBarId: barId });
  }

  issue(barId: string, itemId: string, quantity: number) {
    const qty = this.normalizeQuantity(quantity);
    const record = this.ensureRecord(barId, itemId);
    record.onHand = Math.max(0, record.onHand - qty);
    this.pushTransaction({ type: 'issue', itemId, quantity: qty, fromBarId: barId });
  }

  transfer(fromBarId: string, toBarId: string, itemId: string, quantity: number) {
    if (fromBarId === toBarId) {
      throw new Error('Choose a different destination bar.');
    }

    const qty = this.normalizeQuantity(quantity);
    const fromRecord = this.ensureRecord(fromBarId, itemId);
    const toRecord = this.ensureRecord(toBarId, itemId);

    if (fromRecord.onHand < qty) {
      throw new Error('Not enough stock to transfer.');
    }

    fromRecord.onHand -= qty;
    toRecord.onHand += qty;

    this.pushTransaction({
      type: 'transfer',
      itemId,
      quantity: qty,
      fromBarId,
      toBarId
    });
  }

  listByBar(barId: string) {
    const itemLookup = new Map(this.state.items.map((item) => [item.id, item]));

    return this.state.stock
      .filter((record) => record.barId === barId)
      .map((record) => {
        const item = itemLookup.get(record.itemId);
        return {
          ...record,
          itemName: item?.name ?? record.itemId,
          category: item?.category ?? 'unknown',
          unit: item?.unit ?? 'units',
          variance: record.onHand - record.par,
          status: record.onHand <= 0 ? 'out' : record.onHand < record.par ? 'low' : 'ok'
        };
      })
      .sort((a, b) => a.itemName.localeCompare(b.itemName));
  }

  private ensureRecord(barId: string, itemId: string) {
    const found = this.state.stock.find((record) => record.barId === barId && record.itemId === itemId);
    if (found) return found;

    const created: InventoryStockRecord = { barId, itemId, onHand: 0, par: 0 };
    this.state.stock.push(created);
    return created;
  }

  private normalizeQuantity(value: number) {
    const qty = Math.round(value);
    if (!Number.isFinite(qty) || qty <= 0) {
      throw new Error('Quantity must be greater than zero.');
    }
    return qty;
  }

  private pushTransaction(input: Omit<InventoryTransaction, 'id' | 'createdAt'>) {
    const transaction: InventoryTransaction = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...input
    };
    this.state.transactions.push(transaction);
  }
}

export function createDemoParSystem() {
  const bars: InventoryBar[] = [
    { id: 'guild-main', name: 'The Guild Bar' },
    { id: 'guild-patio', name: 'The Guild Bar - Patio' },
    { id: 'guild-lounge', name: 'The Guild Bar - Lounge' }
  ];

  const items: InventoryItem[] = [
    { id: 'tequila-blanco', name: 'Tequila Blanco', category: 'Spirits', unit: 'bottles' },
    { id: 'bourbon-house', name: 'House Bourbon', category: 'Spirits', unit: 'bottles' },
    { id: 'gin-london-dry', name: 'London Dry Gin', category: 'Spirits', unit: 'bottles' },
    { id: 'campari', name: 'Campari', category: 'Liqueurs', unit: 'bottles' },
    { id: 'lime-juice', name: 'Fresh Lime Juice', category: 'Juice', unit: 'quarts' },
    { id: 'simple-syrup', name: 'Simple Syrup', category: 'Syrup', unit: 'quarts' }
  ];

  const stock: InventoryStockRecord[] = [
    { barId: 'guild-main', itemId: 'tequila-blanco', onHand: 10, par: 12 },
    { barId: 'guild-main', itemId: 'bourbon-house', onHand: 14, par: 10 },
    { barId: 'guild-main', itemId: 'gin-london-dry', onHand: 9, par: 10 },
    { barId: 'guild-main', itemId: 'campari', onHand: 4, par: 6 },
    { barId: 'guild-main', itemId: 'lime-juice', onHand: 3, par: 5 },
    { barId: 'guild-main', itemId: 'simple-syrup', onHand: 6, par: 4 },

    { barId: 'guild-patio', itemId: 'tequila-blanco', onHand: 6, par: 5 },
    { barId: 'guild-patio', itemId: 'bourbon-house', onHand: 5, par: 5 },
    { barId: 'guild-patio', itemId: 'gin-london-dry', onHand: 2, par: 4 },
    { barId: 'guild-patio', itemId: 'campari', onHand: 1, par: 2 },
    { barId: 'guild-patio', itemId: 'lime-juice', onHand: 1, par: 2 },
    { barId: 'guild-patio', itemId: 'simple-syrup', onHand: 2, par: 2 },

    { barId: 'guild-lounge', itemId: 'tequila-blanco', onHand: 4, par: 4 },
    { barId: 'guild-lounge', itemId: 'bourbon-house', onHand: 3, par: 4 },
    { barId: 'guild-lounge', itemId: 'gin-london-dry', onHand: 5, par: 4 },
    { barId: 'guild-lounge', itemId: 'campari', onHand: 2, par: 2 },
    { barId: 'guild-lounge', itemId: 'lime-juice', onHand: 2, par: 2 },
    { barId: 'guild-lounge', itemId: 'simple-syrup', onHand: 1, par: 2 }
  ];

  return new InventoryParSystem({
    bars,
    items,
    stock,
    transactions: []
  });
}
