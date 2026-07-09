export type MaterialItem = {
  id: string;
  objectId: string;
  name: string;
  unit: string;
  stock: number;
  reorderAt: number;
  status: "ok" | "low" | "missing";
};

export const materialSeed: MaterialItem[] = [
  { id: "mat-paper", objectId: "obj-buero", name: "Papierhandtücher", unit: "Pakete", stock: 3, reorderAt: 4, status: "low" },
  { id: "mat-soap", objectId: "obj-buero", name: "Seife", unit: "Kanister", stock: 1, reorderAt: 2, status: "low" },
  { id: "mat-bags", objectId: "obj-buero", name: "Müllsäcke", unit: "Rollen", stock: 8, reorderAt: 3, status: "ok" },
  { id: "mat-cleaner", objectId: "obj-praxis", name: "Flächendesinfektion", unit: "Flaschen", stock: 0, reorderAt: 2, status: "missing" }
];
