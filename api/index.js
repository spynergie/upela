export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(200).json({ ok: true });
  }

  try {
    const body = req.body;

    const weight =
      body.rate.items.reduce((a, i) => a + i.grams, 0) / 1000;

    const response = await fetch("https://cloud.upelgo.com/api/v1/quotes", {
      method: "POST",
      headers: {
        "Authorization": "Bearer JDJ5JDEzJHVBQnpwRXZTVHhnQnVpMnh0UTlHRnVIM3FxMlhCT0p3N3Nvd0h1VE1CeUM5RkVaMVB0aFlP",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        shipment: {
          to: {
            country: body.rate.destination.country,
            zip: body.rate.destination.postal_code
          },
          parcels: [{ weight }]
        }
      })
    });

    const data = await response.json();

    const rates = data.offers.map(o => ({
      service_name: o.carrier + " " + o.service,
      service_code: o.service,
      total_price: Math.round(o.price * 100),
      currency: "EUR"
    }));

    return res.status(200).json({ rates });

  } catch (e) {
    return res.status(200).json({
      rates: [{
        service_name: "Standard",
        service_code: "fallback",
        total_price: "1000",
        currency: "EUR"
      }]
    });
  }
}
