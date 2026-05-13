// src/components/common/DataTable/DataTable.tsx
import React from "react";
import styles from "./DataTable.module.css";

interface Column {
  header: string;
  accessor: string;
  render?: (value: any, row?: any, index?: number) => React.ReactNode;
}

interface DataTableProps {
  columns: Column[];
  data: any[];
}

const DataTable: React.FC<DataTableProps> = ({ columns, data }) => {
  return (
    <div className={styles.tableContainer}>
      <table className={styles.customTable}>
        <thead className={styles.tableHeader}>
          <tr>
            {columns.map((col, index) => (
              <th key={index} className={styles.headerCell}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((row, rowIndex) => (
              <tr key={rowIndex} className={styles.row}>
                {columns.map((col, colIndex) => (
                  <td key={colIndex} className={styles.cell}>
                    {col.render
                      ? col.render(row[col.accessor], row, rowIndex) // Ensure 3 args are passed
                      : row[col.accessor]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className={styles.noData}>
                No traceability data found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
