import React, { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './DataTable.css'

export default function DataTable({
  columns,
  data,
  itemsPerPage = 10,
  loading = false,
  emptyMessage = 'No records found.'
}) {
  const [currentPage, setCurrentPage] = useState(1)

  // Reset to first page when data changes
  useEffect(() => {
    setCurrentPage(1)
  }, [data])

  const totalItems = data.length
  const totalPages = Math.ceil(totalItems / itemsPerPage)

  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems)
  const paginatedData = data.slice(startIndex, endIndex)

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  // Generate pagination items (e.g., 1, 2, 3, '...', 15)
  const getPaginationRange = () => {
    const range = []
    const siblingCount = 1 // number of pages to show on either side of current page

    // If total pages is small, show all pages
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        range.push(i)
      }
      return range
    }

    const leftSiblingIndex = Math.max(currentPage - siblingCount, 1)
    const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages)

    const showLeftSpill = leftSiblingIndex > 2
    const showRightSpill = rightSiblingIndex < totalPages - 1

    if (!showLeftSpill && showRightSpill) {
      const leftItemCount = 3
      for (let i = 1; i <= leftItemCount; i++) {
        range.push(i)
      }
      range.push('...')
      range.push(totalPages)
    } else if (showLeftSpill && !showRightSpill) {
      range.push(1)
      range.push('...')
      const rightItemCount = 3
      for (let i = totalPages - rightItemCount + 1; i <= totalPages; i++) {
        range.push(i)
      }
    } else if (showLeftSpill && showRightSpill) {
      range.push(1)
      range.push('...')
      for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
        range.push(i)
      }
      range.push('...')
      range.push(totalPages)
    }

    return range
  }

  return (
    <div className="data-table-container">
      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col, index) => (
                <th key={index} style={{ width: col.width }}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="table-loading-state">
                  <div className="spinner"></div>
                  <span>Loading records...</span>
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="table-empty-state">
                  <p>{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIndex) => (
                <tr key={row.id || rowIndex}>
                  {columns.map((col, colIndex) => (
                    <td key={colIndex} data-label={col.header}>
                      {col.render ? col.render(row, rowIndex) : row[col.accessor]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="data-table-footer">
          <div className="data-table-info">
            Showing <span className="font-semibold">{totalItems === 0 ? 0 : startIndex + 1}</span> to{' '}
            <span className="font-semibold">{endIndex}</span> of{' '}
            <span className="font-semibold">{totalItems}</span> entries
          </div>

          <div className="data-table-pagination">
            <button
              className="pagination-btn"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>

            {getPaginationRange().map((page, index) => {
              if (page === '...') {
                return (
                  <span key={index} className="pagination-ellipsis">
                    ...
                  </span>
                )
              }
              return (
                <button
                  key={index}
                  className={`pagination-btn ${currentPage === page ? 'pagination-btn--active' : ''}`}
                  onClick={() => handlePageChange(page)}
                >
                  {page}
                </button>
              )
            })}

            <button
              className="pagination-btn"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
