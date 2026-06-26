// In-memory collection of quotations for prototype session persistence
export let globalQuotations = [
  {
    id: 'QUO-2948',
    fileName: 'propeller_hub_assembly.stl',
    fileSizeMb: 12.4,
    material: 'Nylon Carbon Fiber',
    color: 'Cosmic Black',
    resolution: 'Standard (0.20mm)',
    infill: '40% Density',
    quantity: 2,
    priority: 'HIGH',
    status: 'PRICED',
    totalPrice: 1200,
    validUntil: '2026-06-25T23:59:59Z',
    printTrackingId: 'PRT-928',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: 'QUO-1938',
    fileName: 'miniature_goblin_warrior.obj',
    fileSizeMb: 4.8,
    material: 'SLA Photo Resin',
    color: 'Snowflake White',
    resolution: 'Fine (0.12mm)',
    infill: '20% Density',
    quantity: 5,
    priority: 'MEDIUM',
    status: 'PENDING',
    totalPrice: null,
    validUntil: null,
    printTrackingId: null,
    createdAt: new Date().toISOString()
  }
];
