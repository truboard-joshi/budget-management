// import { Select } from "@mantine/core";

// interface BudgetFiltersSectionProps {
//   uploadedBy: string[];
//   onUploadedByChange: (value: string) => void;
// }

// export function BudgetFiltersSection({
//   uploadedBy,
//   onUploadedByChange,
// }: BudgetFiltersSectionProps) {
//   return (
//     <div className="flex flex-wrap items-end gap-4 justify-end">
//       {/* <DatePicker
//         className="w-[240px] border-lg"
//         variant="small"
//         mode="range"
//         value={dateRange}
//         onChange={(value) => onDateRangeChange(value!)}
//         placeholder="Pick date range"
//       />

//       {dateRange && (
//         <Button
//           className="text-sm h-8"
//           variant="ghost"
//           onClick={() => onDateRangeChange(undefined)}
//         >
//           <X className="w-4 h-4 mr-1" />
//           Clear
//         </Button>
//       )} */}

//       <Select
//         className="w-44"
//         placeholder="Generation Subtype"
//         data={uploadedBy.map((user) => ({ value: user, label: user })) || []}
//         value={""}
//         onChange={(value) => onUploadedByChange(value as string)}
//       />
//     </div>
//   );
// }
