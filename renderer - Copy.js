// Frontend JS-in əsas hissəsi
const DEVICE_IP = "10.66.66.63:8080";
const PYTHON_BACKEND_URL = "http://127.0.0.1:8000";

let sebet = []; // Səbət array-i
let paymentPollInterval = null;

// Ödənişi başlat
async function startRealPayment() {
    if (sebet.length === 0) {
        alert("Sifariş etmək üçün səbətiniz boşdur!");
        return;
    }

    const umumiMebleg = sebet.reduce((sum, item) => sum + item.qiymet * item.say, 0);

    let payUuid = null;
    try {
        const payResponse = await fetch(`http://${DEVICE_IP}/api/payment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ "amount": umumiMebleg })
        });
        const payData = await payResponse.json();

        if (payData.errorCode !== 200) {
            alert("Cihaz xətası: " + (payData.errorMsg ?? "Naməlum səhv"));
            return;
        }
        payUuid = payData.data.uuid;
    } catch (e) {
        alert("Hardware-ə qoşulmaq olmur!");
        return;
    }

    // Polling başla
    paymentPollInterval = setInterval(async () => {
        try {
            const queryResponse = await fetch(`http://${DEVICE_IP}/api/query`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ "uuid": payUuid })
            });
            const queryData = await queryResponse.json();

            if (queryData.errorCode === 200) {
                const info = queryData.data.info;
                document.getElementById("payment-status").style.display = "block";
                document.getElementById("payment-status").innerHTML =
                    `Pul: <b>${info.pay_amount} AZN</b> | Status: <b>${info.status}</b>`;

                if (
                    info.status === "payment is completed" ||
                    info.status === "success" ||
                    info.status === "paid"
                ) {
                    clearInterval(paymentPollInterval);

                    // Sifarişi backend-ə göndər
                    await saveOrderToBackend();

                    document.getElementById("payment-status").innerText = "Ödəniş uğurla tamamlandı!";
                    sebet = [];
                    renderSebet();
                }
                // Əlavə status yoxlaması əlavə etmək istəsən, burada edə bilərsən
            } else {
                clearInterval(paymentPollInterval);
                alert("Cihaz statusu alınmadı: " + (queryData.errorMsg ?? "Naməlum səhv"));
            }
        } catch (err) {
            clearInterval(paymentPollInterval);
            alert("Polling zamanı xəta: " + err);
        }
    }, 1000);
}

// Sifarişi backend-ə göndər
async function saveOrderToBackend() {
    const sifarisMelumati = {
        mehsullar: sebet.map(item => ({ mehsul_id: item.id, say: item.say }))
    };

    try {
        const response = await fetch(`${PYTHON_BACKEND_URL}/api/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sifarisMelumati),
        });
        const data = await response.json();

        alert(`Sifarişiniz uğurla qəbul edildi! Sifariş Nömrəsi: ${data.sifaris_detallari.id}`);
    } catch (error) {
        alert('Sifariş ödense də, sistemdə qeydə alınarkən xəta baş verdi.');
    }
}

// Səbət və menyu ilə bağlı funksiyaların sənin kodunda olduğu kimi qalır

// Hadisə bağlama
document.getElementById('order-button').addEventListener('click', startRealPayment);