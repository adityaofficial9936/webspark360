import {
  Document,
  Page,
  Text,
  View,
  Path,
  Svg,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import {
  type Catalog,
  commonFeatures,
  planSummary,
  planScope,
  delivery,
  mailbox,
  money,
  tables,
} from "./catalog";

const ink = "#111111",
  sun = "#EBBD6C",
  cream = "#FFF7E6",
  coral = "#E8694A";
const styles = StyleSheet.create({
  page: {
    backgroundColor: cream,
    color: ink,
    padding: 34,
    paddingBottom: 54,
    fontSize: 10,
    lineHeight: 1.35,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    fontFamily: "Helvetica-Bold",
  },
  heading: { fontFamily: "Helvetica-Bold", fontSize: 21, marginBottom: 10 },
  panel: {
    padding: 12,
    borderRadius: 10,
    border: "1.5pt solid #111111",
    marginBottom: 9,
  },
  footer: {
    position: "absolute",
    bottom: 21,
    left: 34,
    right: 34,
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

// The built-in Helvetica face lacks a rupee glyph.
export function Amount({ text }: { text: string }) {
  const [prefix, amount] = text.split("₹");
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      {prefix && <Text>{prefix}</Text>}
      {amount && (
        <>
          <Svg width={8} height={10} viewBox="0 0 10 12">
            <Path
              d="M1 1H9 M1 4H9 M3 1C8 1 8 7 2 7L7 11"
              stroke={ink}
              strokeWidth={1.3}
            />
          </Svg>
          <Text>{amount}</Text>
        </>
      )}
    </View>
  );
}

export function plansPDF(data: Catalog, name: string, email: string) {
  const included = commonFeatures(data.plans);
  const header = (
    <View fixed style={styles.header}>
      <Text>{name}</Text>
      <Text>WEBSITE PLANS / INR</Text>
    </View>
  );
  const footer = (
    <View fixed style={styles.footer}>
      <Text>{email}</Text>
      <Text
        render={({ pageNumber, totalPages }) => pageNumber + " / " + totalPages}
      />
    </View>
  );
  return renderToBuffer(
    <Document title={name + " Website Plans"} author={name}>
      <Page size="A4" style={styles.page}>
        {header}
        <Text style={styles.heading}>One-time website packages</Text>
        {data.plans.map((p) => (
          <View
            key={p.slug}
            wrap={false}
            style={[
              styles.panel,
              { backgroundColor: p.isPopular ? coral : "#FFFFFF" },
            ]}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 15 }}>
                {p.name}
                {p.isPopular ? "  /  Most popular" : ""}
              </Text>
              <Amount
                text={
                  (p.isStartingFrom ? "Starting price  " : "") +
                  money(p.price) +
                  (p.isStartingFrom ? "+" : "")
                }
              />
            </View>
            <Text style={{ marginVertical: 5 }}>
              {planSummary(p)} {planScope(p, included)}
            </Text>
            <Text>
              {delivery(p)} | {p.supportDays} days support | {p.revisionRounds}{" "}
              revision rounds | Mailbox setup: {mailbox(p.mailboxes)}
            </Text>
          </View>
        ))}
        {!!included.length && (
          <View wrap={false} style={[styles.panel, { backgroundColor: sun }]}>
            <Text style={{ fontFamily: "Helvetica-Bold" }}>
              Included in every plan
            </Text>
            <Text>{included.join("  /  ")}</Text>
          </View>
        )}
        {footer}
      </Page>
      {tables(data).map(({ title, headers, rows }, index, list) => (
        <Page size="A4" style={styles.page} key={title}>
          {header}
          <Text style={styles.heading}>{title}</Text>
          {[headers, ...rows].map((cells, i) => (
            <View
              key={i}
              wrap={false}
              style={{
                flexDirection: "row",
                backgroundColor: i === 0 ? sun : i % 2 ? "#FFFFFF" : cream,
                borderBottom: "0.6pt solid #111111",
                fontSize: 9,
                fontFamily: i === 0 ? "Helvetica-Bold" : "Helvetica",
              }}
            >
              {cells.map((cell, j) => (
                <View key={j} style={{ flex: j === 0 ? 1.5 : 1, padding: 7 }}>
                  {cell.includes("₹") ? (
                    <Amount text={cell} />
                  ) : (
                    <Text>{cell}</Text>
                  )}
                </View>
              ))}
            </View>
          ))}
          {index === list.length - 1 && (
            <View style={{ marginTop: 25 }} wrap={false}>
              <Text style={styles.heading}>Hosting, domains and email</Text>
              {data.infrastructure.map((term) => (
                <View key={term.id} style={{ marginBottom: 8 }}>
                  <Amount text={term.text} />
                </View>
              ))}
            </View>
          )}
          {footer}
        </Page>
      ))}
    </Document>,
  );
}
