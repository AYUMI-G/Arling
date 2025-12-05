import websockets
import asyncio
import json
from openai import OpenAI

all_clients = []

async def send_message(message_type:str, text:str):
    message_data = {
        "type": message_type,
        "text": text
    }
    for client in all_clients:
        await client.send(json.dumps(message_data))

async def new_client_connected(client_socket: websockets.WebSocketClientProtocol):
    print("New client connected!")
    all_clients.append(client_socket)

    client = OpenAI(
        base_url='http://localhost:11434/v1',
        api_key='ollama',
    )
    
    dialog_history = []

    while True:
        new_message = await client_socket.recv()
        print("New message from client:", new_message)

        # Отправляем сообщение пользователя всем клиентам
        await send_message("user", new_message)

        user_input = new_message  # <-- это переменная, которую хотим отправить

        dialog_history.append({
            "role": "user",
            "content": user_input,
        })

        response = client.chat.completions.create(
            model="llama3.1:8b",
            messages=dialog_history,
        )

        response_content = response.choices[0].message.content
        print("Ответ модели:", response_content)
        await send_message("assistant", response_content)

        dialog_history.append({
            "role": "assistant",
            "content": response_content,
        })


async def start_server():
    await websockets.serve(new_client_connected, "localhost", 12345)

if __name__ == '__main__':
    event_loop = asyncio.get_event_loop()
    event_loop.run_until_complete(start_server())
    event_loop.run_forever()




