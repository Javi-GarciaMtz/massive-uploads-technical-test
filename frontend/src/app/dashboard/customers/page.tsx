import * as React from 'react';
import type { Metadata } from 'next';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { CustomersFilters } from '@/components/dashboard/customer/customers-filters';
import { CustomersTable } from '@/components/dashboard/customer/customers-table';

export const metadata = {
  title: `Poblacion`,
} satisfies Metadata;

export default function Page(): React.JSX.Element {
  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={3}>
        <Stack spacing={1} sx={{ flex: '1 1 auto' }}>
          <Typography variant="h4">Población</Typography>
        </Stack>
      </Stack>

      {/* Filtros */}
      {/* <CustomersFilters /> */}

      {/* Tabla de Poblacion */}
      <CustomersTable />
    </Stack>
  );
}
