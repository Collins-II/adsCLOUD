import { Table, TableHeader, TableBody, TableRow, TableCell } from "@/components/ui/table";

interface PlacementTableProps {
  placements: any[];
}

export default function PlacementTable({ placements }: PlacementTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableCell>Name</TableCell>
          <TableCell>Size</TableCell>
          <TableCell>Type</TableCell>
          <TableCell>Impressions</TableCell>
          <TableCell>Revenue</TableCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {placements.map((p) => (
          <TableRow key={p._id}>
            <TableCell>{p.name}</TableCell>
            <TableCell>{p.size}</TableCell>
            <TableCell>{p.adTypes.join(", ")}</TableCell>
            <TableCell>{p.impressions || 0}</TableCell>
            <TableCell>${p.revenue?.toFixed(2) || 0}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
