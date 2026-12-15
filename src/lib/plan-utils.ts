export const money = (n: number) => "₹" + n.toLocaleString("en-IN");

export const delivery = (p: {
  deliveryMin: number;
  deliveryMax: number;
  deliveryOpenEnded?: boolean;
}) => `${p.deliveryMin}–${p.deliveryMax}${p.deliveryOpenEnded ? "+" : ""} working days`;

export const mailbox = (count: number) =>
  count === 0
    ? "Add-on"
    : count === 1
      ? "1 mailbox"
      : "Up to " + count + " mailboxes";
