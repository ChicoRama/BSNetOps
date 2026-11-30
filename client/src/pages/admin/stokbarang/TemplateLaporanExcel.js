import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import toast from 'react-hot-toast';

export const generateLaporanExcel = async (opnameData, namaPeriode, toastId) => {
  try {
    const totalBaris = opnameData.length;


    opnameData.push({
      no: '', kode: '', nama: 'TOTAL KESELURUHAN', kategori: '',
      awal: opnameData.reduce((s, i) => s + (Number(i.awal) || 0), 0),
      masuk: opnameData.reduce((s, i) => s + (Number(i.masuk) || 0), 0),
      keluar: opnameData.reduce((s, i) => s + (Number(i.keluar) || 0), 0),
      akhir: opnameData.reduce((s, i) => s + (Number(i.akhir) || 0), 0),
    });


    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(`Rekap ${namaPeriode.replace('_', ' ')}`);


    worksheet.columns = [
      { header: 'No', key: 'no', width: 6 },
      { header: 'Kode Barang', key: 'kode', width: 16 },
      { header: 'Nama Barang', key: 'nama', width: 32 },
      { header: 'Kategori', key: 'kategori', width: 22 },
      { header: 'Stok Awal', key: 'awal', width: 15 },
      { header: 'Barang Masuk', key: 'masuk', width: 16 },
      { header: 'Barang Keluar', key: 'keluar', width: 16 },
      { header: 'Stok Akhir', key: 'akhir', width: 15 }
    ];


    worksheet.addRows(opnameData);


    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF00664B' }
    };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    headerRow.height = 25;


    worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      row.eachCell({ includeEmpty: false }, (cell, colNumber) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };

        if (rowNumber > 1) {
          if (colNumber === 3) {
            cell.alignment = { vertical: 'middle', horizontal: 'left' };
          } else {
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
          }
        }
      });
    });


    const lastRow = worksheet.getRow(totalBaris + 2);
    lastRow.font = { bold: true };
    lastRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFDE047' }
    };


    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `Laporan_Opname_${namaPeriode}.xlsx`);

    toast.success(`Laporan ${namaPeriode.replace('_', ' ')} berhasil diunduh!`, { id: toastId });

  } catch (error) {
    throw new Error('Gagal menyusun template Excel: ' + error.message);
  }
};