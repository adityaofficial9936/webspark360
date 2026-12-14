import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  Document,
  Page,
  Image as PDFImage,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import { snapshotSchema, type FullQuote } from "./quote-data";
import { dateLabel, formatINR, timeline } from "./quotation";
import { Amount } from "./plans-pdf";

const ink = "#111111",
  cream = "#FFF7E6",
  coral = "#E8694A",
  sun = "#EBBD6C";
const styles = StyleSheet.create({
  page: {
    backgroundColor: cream,
    color: ink,
    padding: 42,
    paddingBottom: 72,
    fontSize: 11,
    lineHeight: 1.45,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  card: {
    padding: 16,
    backgroundColor: "#FFFFFF",
    border: "1.5pt solid #111111",
    borderRadius: 12,
    marginVertical: 9,
  },
  heading: {
    fontFamily: "Helvetica-Bold",
    fontSize: 26,
    lineHeight: 1.2,
    marginTop: 28,
    marginBottom: 16,
  },
  label: { fontFamily: "Helvetica-Bold", fontSize: 13, marginBottom: 6 },
  footer: {
    position: "absolute",
    left: 42,
    right: 42,
    bottom: 28,
    borderTop: "1pt solid #111111",
    paddingTop: 10,
    fontSize: 9,
  },
  line: { borderBottom: "1pt solid #111111", padding: 9, fontSize: 10 },
});
const printable = (text: string) => text.replaceAll("₹", "INR ");
export async function quotePDF(q: FullQuote) {
  const info = snapshotSchema.parse(q.snapshot);
  const logo = await readFile(
    path.join(process.cwd(), "public/logo/webspark360-logo.png"),
  );
  const header = (
    <View fixed style={styles.row}>
      <Text style={styles.label}>{info.siteName}</Text>
      <Text>{q.ref}</Text>
    </View>
  );
  const footer = (
    <View fixed style={[styles.row, styles.footer]}>
      <Text>
        {info.email} / {info.phone}
      </Text>
      <Text
        render={({ pageNumber, totalPages }) => pageNumber + " / " + totalPages}
      />
    </View>
  );
  const intro = (title: string) => (
    <>
      {header}
      <Text style={styles.heading}>{title}</Text>
    </>
  );
  const client = q.company || q.contact;
  return renderToBuffer(
    <Document
      title={q.ref + " · " + client}
      author={info.siteName}
      creationDate={q.createdAt}
    >
      <Page size="A4" style={[styles.page, { backgroundColor: sun }]}>
        <View style={styles.row}>
          <PDFImage src={logo} style={{ width: 116, height: 116 }} />
          <Text style={styles.label}>{q.ref}</Text>
        </View>
        <Text
          style={{ fontSize: 48, fontFamily: "Helvetica-Bold", marginTop: 30 }}
        >
          Quotation
        </Text>
        <Text style={{ fontSize: 20, marginBottom: 28 }}>
          {q.planName} / Website development
        </Text>
        <View style={styles.card}>
          <Text>Prepared exclusively for</Text>
          <Text
            style={{
              fontSize: 23,
              fontFamily: "Helvetica-Bold",
              marginVertical: 8,
            }}
          >
            {client}
          </Text>
          <Text>
            Attention: {[q.contact, q.title].filter(Boolean).join(", ")}
          </Text>
          <Text>{[q.email, q.phone].filter(Boolean).join("   /   ")}</Text>
          <Text>{q.address}</Text>
        </View>
        <View style={[styles.row, styles.card, { backgroundColor: coral }]}>
          <Text>Issued {dateLabel(q.issueDate)}</Text>
          <Text>Valid through {dateLabel(q.validUntil)}</Text>
        </View>
        <View style={{ marginTop: 44 }}>
          <Text style={styles.label}>{info.siteName}</Text>
          <Text>
            {info.address} / {info.domain}
          </Text>
        </View>
        {footer}
      </Page>
      <Page size="A4" style={styles.page}>
        {intro("What we will deliver")}
        <Text>Dear {q.contact},</Text>
        <Text style={{ marginVertical: 14 }}>
          Thank you for considering {info.siteName} for {client}. This quotation
          sets out the deliverables, timing and investment for your website.
          Please review the scope before approving the project.
        </Text>
        <Text style={styles.label}>{q.planName} package</Text>
        <View style={styles.card}>
          <Text>{printable(q.scope)}</Text>
        </View>
        {q.notes && (
          <>
            <Text style={styles.label}>Project notes</Text>
            <Text>{printable(q.notes)}</Text>
          </>
        )}
        {footer}
      </Page>
      <Page size="A4" style={styles.page}>
        {intro("Website structure")}
        <Text>{printable(q.structure)}</Text>
        <View wrap={false} style={[styles.card, { backgroundColor: sun }]}>
          <Text style={styles.label}>Delivery timeline</Text>
          <Text style={{ fontSize: 19 }}>{timeline(q)}</Text>
          <Text style={{ marginTop: 10 }}>
            Work begins after the advance payment and receipt of content, assets
            and access. Delays in feedback may move the delivery date.
          </Text>
        </View>
        {[
          "Confirm pages, content and access",
          "Review the design and consolidate feedback",
          "Build, test and review the website",
          "Approve the final version and launch",
        ].map((step, i) => (
          <Text key={step} style={styles.line}>
            0{i + 1} {step}
          </Text>
        ))}
        {footer}
      </Page>
      <Page size="A4" style={styles.page}>
        {intro("Investment")}
        <View style={[styles.row, styles.line, { backgroundColor: sun }]}>
          {["Description", "Qty", "Unit price", "Amount"].map((s, i) => (
            <Text key={s} style={{ width: [220, 36, 102, 102][i] }}>
              {s}
            </Text>
          ))}
        </View>
        {q.items.map((item) => (
          <View wrap={false} key={item.id} style={[styles.row, styles.line]}>
            <Text style={{ width: 220 }}>{printable(item.description)}</Text>
            <Text style={{ width: 36 }}>{item.qty}</Text>
            {[item.amount, item.qty * item.amount].map((value, i) => (
              <View style={{ width: 102 }} key={i}>
                <Amount text={formatINR(value)} />
              </View>
            ))}
          </View>
        ))}
        <View
          wrap={false}
          style={[
            styles.row,
            styles.card,
            { backgroundColor: coral, fontSize: 15 },
          ]}
        >
          <Text>Total investment</Text>
          <Amount text={formatINR(q.total)} />
        </View>
        {footer}
      </Page>
      <Page size="A4" style={styles.page}>
        {intro("Payment schedule")}
        {q.milestones.map((m) => (
          <View key={m.id} style={[styles.row, styles.card]}>
            <Text style={{ width: 230 }}>{m.label}</Text>
            <Text>{m.percent}%</Text>
            <Amount text={formatINR(m.amount)} />
          </View>
        ))}
        <Text style={styles.heading}>Third-party costs</Text>
        {info.infrastructure.map((t, i) => (
          <View key={i} style={styles.line}>
            <Amount text={t} />
          </View>
        ))}
        {footer}
      </Page>
      <Page size="A4" style={styles.page}>
        {intro("Terms and conditions")}
        {info.terms.map((t) => (
          <View key={t.number} style={{ marginBottom: 12 }}>
            <Text minPresenceAhead={26} style={styles.label}>
              {String(t.number).padStart(2, "0")} {t.title}
            </Text>
            {t.clauses.map((clause, i) => (
              <Text key={i} style={{ fontSize: 10, marginBottom: 2 }}>
                {printable(clause).replace(
                  /Quotations are valid for \d+ days\./i,
                  "This quotation is valid through " +
                    dateLabel(q.validUntil) +
                    ".",
                )}
              </Text>
            ))}
          </View>
        ))}
        {footer}
      </Page>
      <Page size="A4" style={styles.page}>
        {intro("Acceptance")}
        <Text>
          I accept quotation {q.ref}, including the scope, delivery schedule,
          payment milestones and terms stated in this document.
        </Text>
        <View style={[styles.card, styles.row, { backgroundColor: sun }]}>
          <Text>{q.planName}</Text>
          <Amount text={formatINR(q.total)} />
        </View>
        <View style={styles.row}>
          {[client, info.siteName].map((name, i) => (
            <View key={i} style={[styles.card, { width: "48%" }]}>
              <Text style={styles.label}>{name}</Text>
              <Text
                style={{
                  marginTop: 64,
                  borderTop: "1pt solid #111111",
                  paddingTop: 6,
                }}
              >
                Authorized signature
              </Text>
              <Text style={{ marginTop: 14 }}>Name:</Text>
              <Text style={{ marginTop: 14 }}>Date:</Text>
            </View>
          ))}
        </View>
        <Text style={styles.heading}>Next steps</Text>
        <Text>
          Return the signed acceptance page to {info.email} by{" "}
          {dateLabel(q.validUntil)}. We will confirm the advance invoice and
          coordinate content, access and the kickoff meeting.
        </Text>
        {footer}
      </Page>
    </Document>,
  );
}
