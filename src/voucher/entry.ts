import { mountVoucher } from './runtime';
import type { VoucherState } from './model';

const data = document.getElementById('voucher-data');
const root = document.getElementById('voucher-root');
if (data && root) mountVoucher(root, JSON.parse(data.textContent ?? '') as VoucherState);
