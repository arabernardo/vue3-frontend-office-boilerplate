export interface ExcelColumn<Row> {
	header: string
	value: (row: Row) => string | number
	width?: number
}

/**
 * Prefix text that Excel would run as a formula (CSV/formula injection). 中文：给会被 Excel 当作公式执行的文本加前缀，防止公式注入。
 */
export const toSafeCell = (value: string | number): string | number =>
	typeof value === 'string' && /^[=+\-@\t\r]/.test(value) ? `'${value}` : value

/**
 * Build an .xlsx in the browser and download it. exceljs loads only when called. 中文：在浏览器生成并下载 .xlsx，exceljs 仅在调用时加载。
 */
export const exportToExcel = async <Row>(
	fileName: string,
	sheetName: string,
	columns: ExcelColumn<Row>[],
	rows: Row[]
): Promise<void> => {
	const { default: ExcelJS } = await import('exceljs')
	const workbook = new ExcelJS.Workbook()
	const sheet = workbook.addWorksheet(sheetName)

	sheet.columns = columns.map((column) => ({ header: column.header, width: column.width ?? 18 }))
	sheet.getRow(1).font = { bold: true }
	rows.forEach((row) => sheet.addRow(columns.map((column) => toSafeCell(column.value(row)))))

	const buffer = await workbook.xlsx.writeBuffer()
	const url = URL.createObjectURL(
		new Blob([buffer], {
			type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
		})
	)
	const anchor = document.createElement('a')
	anchor.href = url
	anchor.download = `${fileName}.xlsx`
	anchor.click()
	URL.revokeObjectURL(url)
}
