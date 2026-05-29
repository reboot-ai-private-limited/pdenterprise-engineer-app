const columnConfig = [
  { header: 'Call Date', key: 'callDate', minWidth: 75, isDate: true },
  { header: 'Visit Date', key: 'visitdate', minWidth: 75, isDate: true },
  { header: 'Job Status', key: 'jobStatus', minWidth: 125 },
  { header: 'Route', key: 'route', minWidth: 125 },
  { header: 'Dealer', key: 'dealer', minWidth: 150, transform: (val) => val?.name ? `${val.name} (${val.dealerCode})` : 'N/A' },
  { header: 'Call Number', key: 'callNumber', minWidth: 150 },
  { header: 'Customer Name', key: 'customerName', minWidth: 150 },
  { header: 'Mobile Number', key: 'contactNumber', minWidth: 150 },
  { header: 'Call Type', key: 'serviceType', minWidth: 150 },
  { header: 'Warranty', key: 'warrantyTerms', minWidth: 125 },
  { header: 'Product', key: 'productsName', minWidth: 125 },
  { header: 'Actions', key: 'actions', minWidth: 150, isActions: true },
];

export default columnConfig;
