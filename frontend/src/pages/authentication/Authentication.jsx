import StudyLandscape from "../../shared/components/StudyLandscape.jsx";
import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { PetArt } from "../../shared/components/Pet.jsx";
import { authenticate } from "./services/authenticationService.js";

export default function Authentication({ setupRequired, onAuthenticated }) {
  const [mode, setMode] = useState(setupRequired ? "register" : "login");
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmation: "",
    setupKey: "",
  });
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const registering = mode === "register";
  const field = (key) => ({
    value: values[key],
    onChange: (event) =>
      setValues((current) => ({ ...current, [key]: event.target.value })),
  });
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    if (registering && values.password !== values.confirmation) {
      setError("As senhas precisam ser iguais.");
      return;
    }
    if (registering && new TextEncoder().encode(values.password).length > 72) {
      setError("A senha deve ter até 72 bytes. Use uma senha um pouco menor.");
      return;
    }
    setBusy(true);
    try {
      const body = { email: values.email.trim(), password: values.password };
      if (registering)
        Object.assign(body, {
          name: values.name.trim(),
          setupKey: values.setupKey.trim(),
        });
      const session = await authenticate(mode, body);
      setValues((current) => ({
        ...current,
        password: "",
        confirmation: "",
        setupKey: "",
      }));
      onAuthenticated(session);
    } catch (exception) {
      setError(exception.message || "Falha de conexão. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Box
      component="main"
      sx={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        p: { xs: 2, md: 5 },
        bgcolor: "#f1f6fa",
      }}
    >
      <Paper
        sx={{
          width: "100%",
          maxWidth: 960,
          borderRadius: "22px",
          boxShadow: "0 18px 65px #142f481a",
          border: "1px solid #deebf2",
          overflow: "hidden",
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
        }}
      >
        <div className="access-cover">
          <StudyLandscape />
          <Typography component="h1">Nimbo</Typography>
          <span>Seu espaço de estudos</span>
          <div className="access-duo">
            <PetArt stage={1} mood="happy" />
            <PetArt species="husky-nori" stage={1} mood="happy" />
          </div>
        </div>
        <Stack spacing={3} sx={{ p: { xs: 3, md: 5 } }}>
          <Box>
            <Typography
              component="h2"
              variant="h5"
              sx={{ fontWeight: 740, fontSize: 25 }}
            >
              {setupRequired
                ? "Configure sua primeira conta"
                : registering
                  ? "Comece sua jornada"
                  : "Bem-vindo de volta"}
            </Typography>
            {setupRequired && (
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Esta conta ficará com os dados que já existem nesta instalação.
              </Typography>
            )}
          </Box>
          {!setupRequired && (
            <Tabs
              value={mode}
              onChange={(_, value) => {
                setMode(value);
                setError("");
                setValues((current) => ({
                  ...current,
                  password: "",
                  confirmation: "",
                }));
              }}
              variant="fullWidth"
              aria-label="Acesso à conta"
            >
              <Tab label="Entrar" value="login" disabled={busy} />
              <Tab label="Criar conta" value="register" disabled={busy} />
            </Tabs>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          <Stack component="form" onSubmit={submit} spacing={2.5}>
            {registering && (
              <TextField
                label="Nome"
                required
                autoComplete="name"
                disabled={busy}
                slotProps={{ htmlInput: { minLength: 2, maxLength: 80 } }}
                {...field("name")}
              />
            )}
            <TextField
              label="E-mail"
              type="email"
              required
              autoComplete="username"
              disabled={busy}
              slotProps={{ htmlInput: { maxLength: 254 } }}
              {...field("email")}
            />
            <TextField
              label="Senha"
              type={visible ? "text" : "password"}
              required
              autoComplete={registering ? "new-password" : "current-password"}
              disabled={busy}
              helperText={
                registering ? "Use pelo menos 10 caracteres." : undefined
              }
              {...field("password")}
              slotProps={{
                htmlInput: {
                  minLength: registering ? 10 : undefined,
                  maxLength: 128,
                },
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
                        onClick={() => setVisible((current) => !current)}
                        edge="end"
                      >
                        {visible ? <EyeOff size={20} /> : <Eye size={20} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            {registering && (
              <TextField
                label="Confirmar senha"
                type={visible ? "text" : "password"}
                required
                autoComplete="new-password"
                disabled={busy}
                {...field("confirmation")}
              />
            )}
            {setupRequired && (
              <TextField
                label="Chave de configuração"
                required
                autoComplete="off"
                disabled={busy}
                helperText="Copie NIMBO_SETUP_KEY dos logs da API: docker compose logs api. Ela é usada apenas nesta primeira conta."
                {...field("setupKey")}
              />
            )}
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={busy}
              startIcon={
                busy ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <LockKeyhole size={18} />
                )
              }
              sx={{ minHeight: 48 }}
            >
              {busy
                ? "Aguarde..."
                : registering
                  ? "Criar minha conta"
                  : "Entrar"}
            </Button>
          </Stack>
          <Divider />
          <Typography variant="caption" color="text.secondary">
            Cada conta tem seus próprios dados de estudo, materiais e
            companheiros.
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
