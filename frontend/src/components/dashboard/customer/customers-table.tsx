'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';

import { useSelection } from '@/hooks/use-selection';
import { API_CONFIG } from '@/config/api';

// Estructura que vamos a usar en la tabla
export interface CustomerRow {
  id: string;
  nombre: string;
  paterno: string;
  materno: string;
}

// Estructura de la respuesta de la API
interface ApiResponse {
  meta: {
    page: number,
    per_page: number,
    total: number,
    total_pages: number
  },
  data: {
    id: number,
    nombre: string;
    paterno: string;
    materno: string;
  }[];
}

export function CustomersTable(): React.JSX.Element {
  const [rows, setRows] = useState<CustomerRow[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [totalRows, setTotalRows] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Estado para el modal de detalles
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<CustomerRow | null>(null);

  const [details, setDetails] = useState<any | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async (): Promise<void> => {
      try {
        setLoading(true);
        setError(null);

        const token = localStorage.getItem('token');

        const response = await fetch(`${API_CONFIG.url}population`, {
          method: 'POST',
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            page: page + 1,
            per_page: rowsPerPage
          })
        });

        if (!response.ok) {
          const err = await response.json().catch(() => null);
          throw new Error(err?.message || 'Error al obtener los datos');
        }

        const data: ApiResponse = await response.json();

        const mapped: CustomerRow[] = data.data.map((item, index) => {

          return {
            id: String(item.id),
            nombre: item.nombre,
            paterno: item.paterno,
            materno: item.materno,
          };
        });

        setRows(mapped);
        setTotalRows(data.meta?.total ?? mapped.length);

      } catch (error_: unknown) {
        if (error_ instanceof Error) {
          setError(error_.message || 'Ocurrió un error al cargar los datos.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page, rowsPerPage]);

  const fetchDetails = async (id: string) => {
    try {
      setLoadingDetails(true);
      setErrorDetails(null);

      const token = localStorage.getItem('token');

      const response = await fetch(`${API_CONFIG.url}population/${id}`, {
        method: 'GET',
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const err = await response.json().catch(() => null);
        throw new Error(err?.message || "No se pudo obtener detalles.");
      }

      const data = await response.json();
      // data.person → viene dentro del response
      setDetails(data);

    } catch (err: any) {
      setErrorDetails(err.message || "Error desconocido.");
    } finally {
      setLoadingDetails(false);
    }
  };

  const paginatedRows = rows;

  // Selección de filas
  const rowIds = useMemo(() => paginatedRows.map((row) => row.id), [paginatedRows]);

  const { selectAll, deselectAll, selectOne, deselectOne, selected } = useSelection(rowIds);

  const selectedCount = selected?.size ?? 0;
  const selectedSome = selectedCount > 0 && selectedCount < paginatedRows.length;
  const selectedAll = paginatedRows.length > 0 && selectedCount === paginatedRows.length;

  const handlePageChange = (_event: unknown, newPage: number): void => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setRowsPerPage(Number.parseInt(event.target.value, 10));
    setPage(0);
  };

  const effectiveCount = totalRows > 0 ? totalRows : rows.length;

  // Handlers para el modal de detalles
  const handleOpenDetails = (row: CustomerRow): void => {
    setSelectedRow(row);
    setDetailsOpen(true);

    fetchDetails(row.id);
  };

  const handleCloseDetails = (): void => {
    setDetailsOpen(false);
    setSelectedRow(null);
  };

  return (
    <>
      <Card>
        {loading && (
          <Box
            sx={{
              p: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <CircularProgress size={20} />
            <Typography variant="body2">Cargando datos…</Typography>
          </Box>
        )}

        {error && !loading && (
          <Box sx={{ p: 2 }}>
            <Alert severity="error">{error}</Alert>
          </Box>
        )}

        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: '600px' }}>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  {/* <Checkbox
                    checked={selectedAll}
                    indeterminate={selectedSome}
                    onChange={(event) => {
                      if (event.target.checked) {
                        selectAll();
                      } else {
                        deselectAll();
                      }
                    }}
                  /> */}
                </TableCell>
                <TableCell>Nombre completo</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedRows.map((row) => {
                const isSelected = selected?.has(row.id) ?? false;

                const nombreCompleto = `${row.nombre} ${row.paterno} ${row.materno}`;

                return (
                  <TableRow
                    hover
                    key={row.id}
                    selected={isSelected}
                    sx={{ cursor: 'pointer' }}
                    onClick={() => handleOpenDetails(row)}
                  >
                    <TableCell padding="checkbox">
                      {/* <Checkbox
                        checked={isSelected}
                        // Evitamos que el click en el checkbox abra el modal
                        onClick={(event) => event.stopPropagation()}
                        onChange={(event) => {
                          if (event.target.checked) {
                            selectOne(row.id);
                          } else {
                            deselectOne(row.id);
                          }
                        }}
                      /> */}
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2">{nombreCompleto}</Typography>
                    </TableCell>
                  </TableRow>
                );
              })}

              {!loading && paginatedRows.length === 0 && !error && (
                <TableRow>
                  <TableCell colSpan={2}>
                    <Typography variant="body2" align="center" sx={{ py: 2 }}>
                      No hay registros para mostrar.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>
        <Divider />
        <TablePagination
          component="div"
          count={effectiveCount}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
          page={page}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[5, 50, 100]}
        />
      </Card>

      {/* Modal de detalles */}
      <Dialog open={detailsOpen} onClose={handleCloseDetails} fullWidth maxWidth="sm">
        <DialogTitle>Detalles de la persona</DialogTitle>

        <DialogContent dividers>

          {/* LOADING */}
          {loadingDetails && (
            <Box sx={{ display: "flex", gap: 1, alignItems: "center", py: 2 }}>
              <CircularProgress size={22} />
              <Typography>Cargando detalles…</Typography>
            </Box>
          )}

          {/* ERROR */}
          {errorDetails && !loadingDetails && (
            <Alert severity="error">{errorDetails}</Alert>
          )}

          {/* DATOS */}
          {!loadingDetails && !errorDetails && details && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>

              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Nombre
                </Typography>
                <Typography variant="h6">
                  {`${details.person.nombre} ${details.person.paterno} ${details.person.materno}`}
                </Typography>
              </Box>

              <Box>

                {details.phones?.length > 1 ? (
                  <Typography variant="subtitle2" color="text.secondary">
                    Telefonos
                  </Typography>
                ) : (
                  <Typography variant="subtitle2" color="text.secondary">
                    Teléfono
                  </Typography>
                )}

                {details.phones?.length > 0 ? (
                  <List dense>
                    {details.phones.map((tel: any, i: number) => (
                      <ListItem key={i} disableGutters>
                        <ListItemText primary={tel.telefono} />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography variant="body2">
                    Sin teléfonos registrados.
                  </Typography>
                )}
              </Box>

              <Box>
                {details.phones?.length > 1 ? (
                  <Typography variant="subtitle2" color="text.secondary">
                    Direcciones
                  </Typography>
                ) : (
                  <Typography variant="subtitle2" color="text.secondary">
                    Dirección
                  </Typography>
                )}

                {details.addresses?.length > 0 ? (
                  <List dense>
                    {details.addresses.map((dir: any, i: number) => (
                      <ListItem key={i} disableGutters>
                        <ListItemText primary={[
                          dir.calle,
                          dir.numero_exterior,
                          dir.numero_interior,
                          dir.colonia,
                          dir.cp
                        ]
                          .filter(Boolean)
                          .join(", ")} />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography variant="body2">
                    Sin direcciones registradas.
                  </Typography>
                )}
              </Box>

            </Box>
          )}

        </DialogContent>

        <DialogActions>
          <Button onClick={handleCloseDetails}>Cerrar</Button>
        </DialogActions>
      </Dialog>

    </>
  );
}
