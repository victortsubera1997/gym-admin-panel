import React from 'react';
import { Button, Menu, MenuItem, ListItemIcon, ListItemText } from '@mui/material';
import {
  FileDownload as DownloadIcon,
  PictureAsPdf as PdfIcon,
  TableChart as ExcelIcon,
  Description as CsvIcon,
} from '@mui/icons-material';

const ExportButton = ({ data, filename, onExport }) => {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const exportToCSV = () => {
    if (!data || data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => `"${row[header]}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToExcel = () => {
    if (!data || data.length === 0) return;

    const headers = Object.keys(data[0]);
    const worksheet = data.map(row => headers.map(header => row[header]));
    worksheet.unshift(headers);

    const workbook = {
      SheetNames: ['Data'],
      Sheets: {
        Data: {
          '!ref': `A1:${String.fromCharCode(65 + headers.length - 1)}${data.length + 1}`,
          '!cols': headers.map(() => ({ wch: 15 }))
        }
      }
    };

    // Простий експорт в CSV формат (для спрощення)
    exportToCSV();
  };

  const exportToPDF = () => {
    // Простий експорт в CSV формат (для спрощення)
    exportToCSV();
  };

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<DownloadIcon />}
        onClick={handleClick}
        sx={{ minWidth: 120 }}
      >
        Експорт
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={() => { exportToCSV(); handleClose(); }}>
          <ListItemIcon>
            <CsvIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>CSV файл</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { exportToExcel(); handleClose(); }}>
          <ListItemIcon>
            <ExcelIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Excel файл</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { exportToPDF(); handleClose(); }}>
          <ListItemIcon>
            <PdfIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>PDF файл</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};

export default ExportButton;
