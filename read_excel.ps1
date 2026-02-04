$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$workbook = $excel.Workbooks.Open("c:\Users\ASUFX507ZC4HN057W\Downloads\Gestione_vendite_completo (1).xlsx")
$sheet = $workbook.Sheets.Item("Monitoraggio e Budget")
$usedRange = $sheet.UsedRange
$rows = $usedRange.Rows.Count
$cols = $usedRange.Columns.Count
Write-Host "Rows: $rows Cols: $cols"
Write-Host "---"
for($r = 1; $r -le [Math]::Min($rows, 60); $r++) {
    $rowData = @()
    for($c = 1; $c -le [Math]::Min($cols, 20); $c++) {
        $cell = $sheet.Cells.Item($r, $c)
        $rowData += $cell.Text
    }
    Write-Host ($rowData -join " | ")
}
$workbook.Close($false)
$excel.Quit()
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
