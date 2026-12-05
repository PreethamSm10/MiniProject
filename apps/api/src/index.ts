import { createApp } from "./app.js";
import { config } from "./config.js";
import { logger } from "./lib/logger.js";
import { startScheduler } from "./services/scheduler.js";
import { getPaymentProvider } from "./payments/index.js";

const app = createApp();
getPaymentProvider();
startScheduler();

app.listen(config.port, () => {
  logger.info(
    {
      port: config.port,
      payments: config.useFakePayments ? "FakeProvider" : "RazorpayProvider",
      payoutsEnabled: config.payoutsEnabled,
    },
    "PayPact API listening",
  );
});