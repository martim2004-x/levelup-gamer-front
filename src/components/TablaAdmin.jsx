/** props: columnas, children, titulo, accion */
export default function TablaAdmin({ columnas = [], children, titulo, accion }) {
  return (
    <section className="admin-panel">
      {(titulo || accion) && (
        <div className="admin-tabla-header d-flex justify-content-between align-items-center mb-3">
          {titulo && <h2 className="h5 mb-0">{titulo}</h2>}
          {accion}
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-dark table-hover align-middle admin-tabla mb-0">
          <thead>
            <tr>
              {columnas.map((columna) => (
                <th key={columna} scope="col">
                  {columna}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </section>
  )
}
