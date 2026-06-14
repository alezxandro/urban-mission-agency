import app from './server';

const PORT = process.env.PORT ?? 3000;

app.listen(PORT, () => {
  console.log(`Server in esecuzione su http://localhost:${PORT}`);
});
