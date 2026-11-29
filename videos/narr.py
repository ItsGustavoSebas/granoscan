import asyncio, edge_tts, sys
V = "es-BO-MarceloNeural"
S = {
 "g1": "En el acopio, el precio de tu camión de soya se decide a ojo.",
 "g2": "Una persona mira la muestra y calcula el descuento. Y el productor no tiene cómo discutirlo.",
 "g3": "Con GranoScan, tomas una foto a la muestra. En segundos, el celular clasifica cada grano: sano, quebrado, dañado, verde o impureza. Y calcula el descuento con la tabla del acopio.",
 "g4": "El resultado queda en una boleta digital, con foto y código QR, firmada por el productor y el recibidor.",
 "g5": "Y el acopio lo ve todo en vivo: cada camión, cada zona, la calidad de toda la campaña.",
 "g6": "GranoScan. La calidad del grano en diez segundos, con evidencia.",
 "c1": "El litro de diésel casi se duplicó. Hoy, cada camión que sale con aire quema plata.",
 "c2": "Con CuboCarga, apuntas el celular a la caja, y la cámara mide largo, ancho y alto en segundos.",
 "c3": "Después, el camión se arma solo. Cincuenta y un bultos, cuatro paradas, ordenados como un Tetris. El volumen usado sube al noventa y seis por ciento.",
 "c4": "CuboCarga revisa el peso por eje y guía al estibador por voz, parada por parada.",
 "c5": "El mismo pedido pasa de cinco viajes a cuatro.",
 "c6": "CuboCarga. Llena cada camión como un Tetris perfecto.",
}
async def main():
    for k, t in S.items():
        await edge_tts.Communicate(t, V, rate="+4%").save(f"public/{k}.mp3")
asyncio.run(main())
