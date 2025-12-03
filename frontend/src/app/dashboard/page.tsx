import * as React from 'react';
import type { Metadata } from 'next';
import Grid from '@mui/material/Grid';
import { PoblacionUpload } from '@/components/poblacion-upload/upload';
export const metadata = { title: `Upload` } satisfies Metadata;

export default function Page(): React.JSX.Element {
  return (
    <Grid container spacing={3}>
      <Grid
        size={{
          lg: 12,
          xs: 12,
        }}
      >
        <PoblacionUpload />
      </Grid>
    </Grid>
  );
}
