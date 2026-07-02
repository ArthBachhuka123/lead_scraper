from urllib import request
import requests 

user_message = "The best working Ai engineers on LinkedIn"

url = "https://digressional-pandora-excludible.ngrok-free.dev/webhook-test/85ab9b76-6759-453c-8aff-d484f13522dd"

response = requests.post(url, json={"message": user_message}, timeout=120)

print(response.status_code) 
print(response.json())