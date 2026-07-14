import CurrencyExchangeRoundedIcon from "@mui/icons-material/CurrencyExchangeRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import {
  currencyOptions,
  type CurrencyCode
} from "../contexts/PreferencesContext";
import { usePreferences } from "../hooks/usePreferences";
import { formatCurrency } from "../utils/formatters";

export function SettingsPage() {
  const { currency, setCurrency, currencyOption } = usePreferences();
  const [draftCurrency, setDraftCurrency] = useState<CurrencyCode>(currency);
  const hasChanges = draftCurrency !== currency;
  const previewOption =
    currencyOptions.find((option) => option.code === draftCurrency) ?? currencyOptions[0];

  const handleSave = () => {
    setCurrency(draftCurrency);
  };

  return (
    <>
      <PageHeader title="Settings" eyebrow="Preferences" />

      <Box sx={{ maxWidth: 840 }}>
        <SectionCard title="Currency" subtitle="Choose how monetary amounts are displayed throughout the app.">
          <Stack spacing={3}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
              <Avatar
                sx={{
                  width: 54,
                  height: 54,
                  bgcolor: "primary.main",
                  fontWeight: 900
                }}
              >
                {previewOption.symbol}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography fontWeight={850}>Display currency</Typography>
                <Typography variant="body2" color="text.secondary">
                  This changes currency symbols and number formatting only. It does not convert stored values or modify API data.
                </Typography>
              </Box>
            </Stack>

            <FormControl fullWidth>
              <InputLabel id="currency-setting-label">Currency</InputLabel>
              <Select
                labelId="currency-setting-label"
                label="Currency"
                value={draftCurrency}
                onChange={(event) => setDraftCurrency(event.target.value as CurrencyCode)}
              >
                {currencyOptions.map((option) => (
                  <MenuItem key={option.code} value={option.code}>
                    <Stack direction="row" spacing={1.25} alignItems="center" width="100%">
                      <Typography sx={{ minWidth: 32 }} fontWeight={900}>
                        {option.symbol}
                      </Typography>
                      <Typography sx={{ flex: 1 }}>{option.label}</Typography>
                      <Chip size="small" label={option.code} variant="outlined" />
                    </Stack>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box
              sx={{
                p: 2.25,
                border: 1,
                borderColor: "divider",
                borderRadius: 3,
                bgcolor: "background.default"
              }}
            >
              <Typography variant="caption" color="text.secondary" fontWeight={800}>
                PREVIEW
              </Typography>
              <Typography variant="h4" fontWeight={900} sx={{ mt: 0.5 }}>
                {formatCurrency(123456.78, draftCurrency)}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Current app currency: {currencyOption.label} ({currencyOption.code})
              </Typography>
            </Box>

            <Stack direction="row" justifyContent="flex-end">
              <Button
                variant="contained"
                startIcon={hasChanges ? <SaveRoundedIcon /> : <CurrencyExchangeRoundedIcon />}
                disabled={!hasChanges}
                onClick={handleSave}
              >
                Save currency
              </Button>
            </Stack>
          </Stack>
        </SectionCard>
      </Box>
    </>
  );
}
