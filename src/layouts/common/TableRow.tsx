export function TableRow(props: {
  title: string;
  value: JSX.Element | string | number;
  extraCol?: JSX.Element | string | number;
  colSpan?: number;
  extraTD?: number;
  withAsterisk?: boolean;
  centerHeader?: boolean;
  rightAlignContent?: boolean;
  centerAlignContent?: boolean;
}) {
  const { title, value, extraCol, colSpan, extraTD, withAsterisk, centerHeader, rightAlignContent, centerAlignContent } = props;

  const createTD = (c: number) => {
    const tds: JSX.Element[] = [];
    for (let i = 0; i < c; i++) {
      tds.push(
        <td key={i} className='border border-transparent'>
          &nbsp;
        </td>,
      );
    }
    return tds;
  };

  return (
    <tr className='align-middle'>
      <th
        className={`text-left align-middle whitespace-nowrap border border-transparent text-truboard-primary-500 text-sm font-medium px-2 py-1 ${
          withAsterisk ? "relative" : ""
        }`}
        style={{ verticalAlign: centerHeader ? "middle" : undefined }}>
        {title}
        {withAsterisk && <span className='text-error text-[14px]'> *</span>}
      </th>
      <td colSpan={colSpan ? colSpan : 1} className={`border border-transparent px-2 py-1 ${rightAlignContent ? "text-right" : "text-left"}`}>
        {value}
      </td>
      {extraCol ? (
        <td
          colSpan={colSpan ? colSpan : 1}
          className={`border border-transparent px-2 py-1 ${centerAlignContent ? "text-center" : rightAlignContent ? "text-right" : "text-left"}`}>
          {extraCol}
        </td>
      ) : null}
      {extraTD ? createTD(extraTD) : null}
    </tr>
  );
}
