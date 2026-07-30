import 'server-only';

import type { Vendor } from '@repo/api/wedding/vendors/types';

import { pool } from '@/server/db/pool';

interface VendorRow {
  id: string;
  name: string;
  category: string;
  phone: string | null;
  address: string | null;
  memo: string | null;
  created_at: Date;
  updated_at: Date;
}

interface CreateVendorParams {
  name: string;
  category: string;
  phone?: string;
  address?: string;
  memo?: string;
}

export async function getVendors() {
  const result = await pool.query<VendorRow>(
    `
      select *
      from vendors
      order by category asc, name asc, created_at asc
    `,
  );

  return result.rows.map(mapVendorRow);
}

export async function createVendor(params: CreateVendorParams) {
  const result = await pool.query<VendorRow>(
    `
      insert into vendors (
        name,
        category,
        phone,
        address,
        memo
      )
      values ($1, $2, $3, $4, $5)
      returning *
    `,
    [
      params.name,
      params.category,
      params.phone ?? null,
      params.address ?? null,
      params.memo ?? null,
    ],
  );

  const [vendor] = result.rows;

  if (!vendor) {
    throw new Error('업체 저장 결과를 찾을 수 없습니다.');
  }

  return mapVendorRow(vendor);
}

function mapVendorRow(row: VendorRow): Vendor {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    phone: row.phone,
    address: row.address,
    memo: row.memo,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}
