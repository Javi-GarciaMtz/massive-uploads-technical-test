'use client';

import React, { useCallback, useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { API_CONFIG } from '@/config/api';

export function PoblacionUpload(): React.JSX.Element {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isValidExcelFile = (file: File): boolean => {
    const validExtensions = ['.xlsx', '.xls', '.csv'];
    const lowerName = file.name.toLowerCase();
    return validExtensions.some((ext) => lowerName.endsWith(ext));
  };

  const handleFile = (file: File | null): void => {
    if (!file) return;

    if (!isValidExcelFile(file)) {
      setError('Solo se permiten archivos Excel (.xlsx, .xls) o CSV.');
      setSelectedFile(null);
      setSuccessMsg(null);
      return;
    }

    setError(null);
    setSuccessMsg(null);
    setSelectedFile(file);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setDragActive(false);

    const file = event.dataTransfer.files?.[0];
    handleFile(file || null);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    handleFile(file || null);
  };

  const handleUpload = useCallback(async (): Promise<void> => {
    if (!selectedFile) {
      setError('Primero selecciona un archivo.');
      return;
    }

    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const token = localStorage.getItem('token');

      const response = await fetch(`${API_CONFIG.url}test/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const err = await response.json().catch(() => null);
        throw new Error(err?.message || 'Error al subir el archivo');
      }

      const data = await response.json();
      // console.log(data);

      setSuccessMsg('Archivo cargado correctamente.');
      setSelectedFile(null);
    } catch (error_: unknown) {
      if (error_ instanceof Error) {
        setError(error_.message || 'Ocurrió un error al procesar el archivo.');
      } else {
        setError('Ocurrió un error al procesar el archivo.');
      }
    } finally {
      setLoading(false);
    }
  }, [selectedFile]);

  return (
    <Stack spacing={3}>
      <input
        id="poblacion-file-input"
        type="file"
        accept=".xlsx,.xls,.csv"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <Paper
        variant="outlined"
        sx={{
          borderStyle: 'dashed',
          p: 4,
          textAlign: 'center',
          cursor: 'pointer',
          bgcolor: dragActive ? 'action.hover' : 'background.paper',
          transition: '0.2s',
          borderRadius: 3,
          borderColor: dragActive ? 'primary.main' : 'divider',
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() =>
          document
            .querySelector<HTMLInputElement>('#poblacion-file-input')
            ?.click()
        }
      >
        <Stack spacing={2} alignItems="center">
          <Box
            sx={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
            }}
          >
            <CloudUploadIcon fontSize="large" />
          </Box>

          <Typography variant="subtitle1" fontWeight={600}>
            Arrastra y suelta tu archivo aquí
          </Typography>
          <Typography variant="body2" color="text.secondary">
            o haz clic para seleccionarlo desde tu equipo
          </Typography>

          {selectedFile && (
            <Typography variant="body2">
              Archivo seleccionado: <strong>{selectedFile.name}</strong>
            </Typography>
          )}
        </Stack>
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}
      {successMsg && (
        <Alert icon={<CheckCircleIcon />} severity="success">
          {successMsg}
        </Alert>
      )}

      <Button
        variant="contained"
        onClick={handleUpload}
        disabled={!selectedFile || loading}
      >
        {loading ? (
          <>
            <CircularProgress size={20} sx={{ mr: 1 }} /> Procesando…
          </>
        ) : (
          'Subir y procesar'
        )}
      </Button>
    </Stack>
  );
}
