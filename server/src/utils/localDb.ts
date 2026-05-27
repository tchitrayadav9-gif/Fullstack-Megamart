import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(__dirname, '../../db.json');

export interface LocalData {
  users: any[];
  products: any[];
  orders: any[];
}

const defaultData: LocalData = {
  users: [],
  products: [],
  orders: []
};

export class LocalDB {
  private static read(): LocalData {
    try {
      if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2));
        return defaultData;
      }
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      console.error('Error reading local db file, resetting data', err);
      return defaultData;
    }
  }

  private static write(data: LocalData): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    } catch (err) {
      console.error('Error writing local db file', err);
    }
  }

  // Generic Operations
  public static getCollection(collection: keyof LocalData): any[] {
    const data = this.read();
    return data[collection] || [];
  }

  public static setCollection(collection: keyof LocalData, items: any[]): void {
    const data = this.read();
    data[collection] = items;
    this.write(data);
  }

  public static find(collection: keyof LocalData, query: (item: any) => boolean): any[] {
    const items = this.getCollection(collection);
    return items.filter(query);
  }

  public static findOne(collection: keyof LocalData, query: (item: any) => boolean): any | null {
    const items = this.getCollection(collection);
    return items.find(query) || null;
  }

  public static insert(collection: keyof LocalData, item: any): any {
    const items = this.getCollection(collection);
    const newItem = {
      _id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...item
    };
    items.push(newItem);
    this.setCollection(collection, items);
    return newItem;
  }

  public static update(
    collection: keyof LocalData,
    query: (item: any) => boolean,
    updates: any
  ): any | null {
    const items = this.getCollection(collection);
    const index = items.findIndex(query);
    if (index === -1) return null;

    items[index] = {
      ...items[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.setCollection(collection, items);
    return items[index];
  }

  public static delete(collection: keyof LocalData, query: (item: any) => boolean): boolean {
    const items = this.getCollection(collection);
    const lengthBefore = items.length;
    const filtered = items.filter((item) => !query(item));
    this.setCollection(collection, filtered);
    return filtered.length < lengthBefore;
  }
}
