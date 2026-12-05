import fs from "node:fs";
import { Kafka, KafkaConfig, SASLOptions } from "kafkajs";

const readPem = (value?: string) => {
  if (!value) return undefined;
  if (fs.existsSync(value)) return fs.readFileSync(value, "utf8");
  return value.replace(/\\n/g, "\n");
};

export function createKafka(clientId: string) {
  const ca = readPem(process.env.KAFKA_SSL_CA);
  const cert = readPem(process.env.KAFKA_SSL_CERT);
  const key = readPem(process.env.KAFKA_SSL_KEY);
  const username = process.env.KAFKA_SASL_USERNAME;
  const password = process.env.KAFKA_SASL_PASSWORD;

  const config: KafkaConfig = {
    clientId,
    brokers: (process.env.KAFKA_BROKER || "localhost:9092").split(","),
  };

  if (ca || cert || key || process.env.KAFKA_SSL === "true") {
    config.ssl = { ca: ca ? [ca] : undefined, cert, key, rejectUnauthorized: true };
  }

  if (username && password) {
    config.sasl = {
      mechanism: process.env.KAFKA_SASL_MECHANISM || "scram-sha-256",
      username,
      password,
    } as SASLOptions;
    config.ssl ??= true;
  }

  return new Kafka(config);
}

export async function ensureTopic(kafka: Kafka, topic: string) {
  const admin = kafka.admin();
  try {
    await admin.connect();
    await admin.createTopics({ topics: [{ topic, numPartitions: 1 }] });
  } catch (err) {
    console.warn(`Could not create topic "${topic}" automatically. Create it in your Kafka console if it doesn't exist.`, err);
  } finally {
    await admin.disconnect().catch(() => {});
  }
}
