import React from 'react'
import { Spinner } from 'reactstrap'

export default function VATBreakdown() {
  return (
    <div className="justify-content-center align-items-center d-flex h-100">
        <Spinner color="primary" animation="border" role="status" />
        <div>VAT Breakdown Page</div>
        <p>Note: This page is under development and will be available soon.</p>
    </div>
  )
}
