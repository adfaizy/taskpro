import { Card, Typography } from "@mui/material";

const StatCard = ({ label, value }: { label: string; value: number | string }) => (
  <Card sx={{ p: 2 }}>
    <Typography color="text.secondary" variant="body2">
      {label}
    </Typography>
    <Typography variant="h4">{value}</Typography>
  </Card>
);

export default StatCard;
