const email = ["Email support", "mailto:rk4009023@gmail.com"];
const orders = ["My orders", "/shop/account?tab=orders"];
const checkout = ["Checkout", "/shop/checkout"];
const terms = ["Store terms", "/terms.html"];

const topics = [
  {
    match: /refund|return|exchange|cancel|damaged|wrong item|wapas|kharab|रिफंड|वापस|रद्द/i,
    en: "For a return, exchange, cancellation or damaged item, email the store with your order number and what happened. The team can confirm the options for your order.",
    hi: "Return, exchange, cancellation ya damaged item ke liye apna order number aur problem store ko email karein. Team aapke order ke options confirm karegi.",
    links: [email, orders, terms],
  },
  {
    match: /failed|charged|debited|deducted|paisa kat|paise kat|पैसे कट/i,
    en: "Check the payment status in your order details. If a charge and the order status disagree, email support with the order number if available. Keep card details and OTPs private.",
    hi: "My orders mein payment status dekhein. Agar paise kat gaye aur order confirm nahi hua, support ko email karein. Order number ho to likhein. Card details ya OTP share na karein.",
    links: [orders, email],
  },
  {
    match: /address|pincode|pata|पता/i,
    en: "Open Addresses in your account to add or edit a saved address. Select your delivery address at checkout. For an order already placed, contact support about any change.",
    hi: "Account ke Addresses mein pata add ya edit karein. Checkout par delivery address chunein. Order place ho chuka hai to address change ke liye support se baat karein.",
    links: [["Addresses", "/shop/account?tab=addresses"], email],
  },
  {
    match: /cash|\bcod\b|pay|razorpay|upi|भुगतान|पेमेंट/i,
    en: "At checkout, select a delivery address, then choose Pay online with Razorpay or Cash on delivery. You can review the total before placing your order.",
    hi: "Checkout par delivery address chunein. Phir Razorpay se online pay karein ya Cash on delivery chunein. Order place karne se pehle total dekh sakte hain.",
    links: [checkout],
  },
  {
    match: /checkout|place an? order|place my order|buy|cart|bag|kharid|खरीद/i,
    en: "Add a product to your bag, open checkout and select a delivery address. Review your items and total, choose a payment method, then place the order.",
    hi: "Product bag mein add karein, checkout kholein aur delivery address chunein. Items aur total check karke payment method chunein aur order place karein.",
    links: [["Browse products", "/shop/listing"], checkout],
  },
  {
    match: /order|track|deliver|shipping|shipment|parcel|courier|ऑर्डर|डिलीवरी/i,
    en: "Sign in and open My orders. Select your order to see its current status and use Refresh for the latest update. For a delivery estimate or delay, email support with the order number.",
    hi: "Sign in karke My orders kholein. Apna order chunein aur latest status ke liye Refresh dabayein. Delivery date ya delay ke liye order number ke saath support ko email karein.",
    links: [orders, email],
  },
  {
    match: /privacy|personal data|delete.*account|terms|policy/i,
    en: "The privacy policy explains how the store uses your data. For access, corrections or deletion, email support from your account email address.",
    hi: "Privacy policy mein data use ki details hain. Apna data dekhne, badalne ya delete karwane ke liye apni account email se support ko likhein.",
    links: [["Privacy policy", "/privacy.html"], terms, email],
  },
  {
    match: /account|sign.?in|log.?in|register|password/i,
    en: "Open My account and sign in to see orders and saved addresses. If you cannot access your account, email support. Keep passwords and verification codes private.",
    hi: "My account kholkar sign in karein. Yahan orders aur saved addresses milenge. Login mein dikkat ho to support ko email karein. Password aur OTP private rakhein.",
    links: [["My account", "/shop/account"], email],
  },
  {
    match: /human|agent|support|contact|email|complaint|insaan|शिकायत/i,
    en: "You can reach the Rajan Shopping team at rk4009023@gmail.com. For an existing order, include its order number and a short description of the issue.",
    hi: "Rajan Shopping team ko rk4009023@gmail.com par email karein. Order se judi problem ke liye order number aur thodi detail likhein.",
    links: [email],
  },
];

export function supportReply(question, language, awaitingProduct = false) {
  const hi = language === "hi";
  const topic = topics.find(item => item.match.test(question));
  if (topic) return { text: topic[language], links: topic.links };

  const query = question.match(/^(?:find|search(?: for)?|show me|look for)\s+(.+)/i)?.[1];
  const genericProduct = /^(?:a |an )?(?:products?|items?)$/i.test(query || "");
  if ((query && !genericProduct) || (awaitingProduct && !genericProduct && !/product khojein/i.test(question))) {
    const keyword = (query || question).trim();
    return {
      text: hi ? "Is naam se current catalog mein matches, prices aur product details dekhein." : "Search the current catalog for this name to see matching items, prices and product details.",
      links: [[hi ? "Results dekhein" : "View search results", "/shop/search?keyword=" + encodeURIComponent(keyword)]],
    };
  }
  if (/product|catalog|price|stock|size|find|search|brand|daam|कीमत/i.test(question)) {
    return {
      text: hi ? "Kaunsa product chahiye? Product, brand ya category ka naam likhein." : "What are you looking for? Type a product name, brand or category.",
      links: [["Browse products", "/shop/listing"]], awaitingProduct: true,
    };
  }
  return {
    text: hi ? "Main products, orders, payment aur returns mein madad kar sakta hoon. Kisi aur sawaal ke liye store team ko email karein." : "I can help with products, orders, payments and returns. Choose a topic below, or email the store team for another question.",
    links: [email],
  };
}
