#include <ESP8266WiFi.h>
#include <WiFiClient.h>
#include <ESP8266WebServer.h>
#include <ESP8266mDNS.h>
#include <DHT.h>
#include <Servo.h>

MDNSResponder mdns;

#define Rele D1
#define RAIN_SENSOR_PIN D7  // Датчик дождя (цифровой)
#define SOIL_SENSOR A0      // Датчик влажности почвы (аналоговый, тот же A0)

const char* ssid = "AportLife";
const char* password = "9780521614";

IPAddress ip(192, 168, 1, 35);
IPAddress gateway(192, 168, 1, 1);
IPAddress subnet(255, 255, 255, 0);

ESP8266WebServer server(80);
DHT dht(D6, DHT11);
Servo myservo;

unsigned int value = 0;
bool servo = 0;

void setup(void) {
  myservo.attach(D5);
  pinMode(SENSOR, INPUT);
  pinMode(SOIL_SENSOR, INPUT);      // Датчик влажности почвы
  pinMode(RAIN_SENSOR_PIN, INPUT);  // Датчик дождя
  pinMode(Rele, OUTPUT);

  dht.begin();
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  WiFi.config(ip, gateway, subnet);
  Serial.println("");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("");
  Serial.print("Connected to ");
  Serial.println(ssid);
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());

  if (mdns.begin("esp8266", WiFi.localIP())) {
    Serial.println("MDNS responder started");
  }

  server.on("/", []() {
    server.send(200, "text/html", webPage());
  });

  server.on("/socket1On", []() {
    myservo.write(0);
    servo = 1;
    server.send(200, "text/html", webPage());
    delay(100);
  });

  server.on("/socket1Off", []() {
    myservo.write(90);
    servo = 0;
    server.send(200, "text/html", webPage());
    delay(100);
  });

  server.on("/socket2On", []() {
    digitalWrite(Rele, HIGH);
    server.send(200, "text/html", webPage());
    delay(100);
  });

  server.on("/socket2Off", []() {
    digitalWrite(Rele, LOW);
    server.send(200, "text/html", webPage());
    delay(100);
  });

  server.begin();
  Serial.println("HTTP server started");
}

void loop(void) {
  server.handleClient();
}

String webPage() {
  value = analogRead(SENSOR);                    // фоторезистор
  int soilMoisture = analogRead(SOIL_SENSOR);    // влажность почвы
  int rainState = digitalRead(RAIN_SENSOR_PIN);  // датчик дождя

  float h = dht.readHumidity();
  float t = dht.readTemperature();

  String web;
  web += "<head><meta http-equiv=\"Refresh\" content=\"5; URL=http://192.168.1.35\">";
  web += "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"/>";
  web += "<meta charset=\"utf-8\"><title>WEMOS D1 ESP8266</title>";
  web += "<style>button{color:red;padding: 10px 27px;}</style></head>";

  web += "<h1 style=\"text-align: center;font-family: Open sans;font-weight: 100;font-size: 40px;\">Панель управления</h1><div><br>";

  // Температура
  web += "<p style=\"text-align: center;margin-top: 0px;margin-bottom: 5px;\">Температура в помещении (С°)</p>";
  web += "<div style=\"text-align: center;width: 98px;color:white ;padding: 15px 70px;background-color: #5191e4;margin: 0 auto;\">" + String((float)t) + "</div><br>";

  // Влажность
  web += "<p style=\"text-align: center;margin-top: 0px;margin-bottom: 5px;\">Влажность в помещении (%)</p>";
  web += "<div style=\"text-align: center;width: 98px;color:white ;padding: 15px 70px;background-color: #5191e4;margin: 0 auto;\">" + String((float)h) + "</div><br><br>";

  // Фоторезистор
  web += "<p style=\"text-align: center;margin-top: 0px;margin-bottom: 5px;\">Данные с фоторезистора</p>";
  web += "<div style=\"text-align: center;width: 98px;color:white ;padding: 15px 70px;background-color: #FF8C00;margin: 0 auto;\">" + String(value) + "</div><br><br>";

  // Влажность почвы
  web += "<p style=\"text-align: center;margin-top: 0px;margin-bottom: 5px;\">Влажность почвы</p>";
  web += "<div style=\"text-align: center;width: 98px;color:white; padding: 15px 70px; background-color: #8A2BE2; margin: 0 auto;\">" + String(soilMoisture) + "</div><br><br>";

  // Датчик дождя
  web += "<p style=\"text-align: center;margin-top: 0px;margin-bottom: 5px;\">Наличие дождя</p>";
  if (rainState == 0) {
    web += "<div style=\"text-align: center;width: 98px;color:white; padding: 15px 70px; background-color: #1E90FF; margin: 0 auto;\">Дождь</div>";
  } else {
    web += "<div style=\"text-align: center;width: 98px;color:white; padding: 15px 70px; background-color: #FFD700; margin: 0 auto;\">Сухо</div>";
  }
  web += "<br><br>";

  // Управление окнами
  web += "<p style=\"text-align: center;margin-top: 0px;margin-bottom: 5px;\">Окна</p>";
  if (servo == 1) {
    web += "<div style=\"text-align: center;width: 98px;color:white ;padding: 15px 70px;background-color: #43a209;margin: 0 auto;\">Окна открыты</div>";
  } else {
    web += "<div style=\"text-align: center;width: 98px;color:white ;padding: 15px 70px;background-color: #ec1212;margin: 0 auto;\">Окна закрыты</div>";
  }
  web += "<div style=\"text-align: center;margin: 5px 0px;\"> <a href=\"socket1Off\"><button style=\"width:115px;\">ЗАКР</button></a>&nbsp;<a href=\"socket1On\"><button style=\"width:115px;\">ОТКР</button></a></div><br><br>";

  // Полив / вентиляция
  web += "<p style=\"text-align: center;margin-top: 0px;margin-bottom: 5px;\">Вентиляция</p>";
  if (digitalRead(Rele) == 1) {
    web += "<div style=\"text-align: center;width: 98px;color:white ;padding: 15px 70px;background-color: #43a209;margin: 0 auto;\">Вентиляция включена</div>";
  } else {
    web += "<div style=\"text-align: center;width: 98px;color:white ;padding: 15px 70px;background-color: #ec1212;margin: 0 auto;\">Вентиляция выключена</div>";
  }
  web += "<div style=\"text-align: center;margin: 5px 0px;\"> <a href=\"socket2Off\"><button style=\"width:115px;\">ВЫКЛ</button></a>&nbsp;<a href=\"socket2On\"><button style=\"width:115px;\">ВКЛ</button></a></div><br><br>";

  // Обновить
  web += "<div style=\"text-align:center;margin-top: 20px;\"><a href=\"/\"><button style=\"width:158px;\">REFRESH</";
}
