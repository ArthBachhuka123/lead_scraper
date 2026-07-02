import streamlit as st
import requests

st.set_page_config(page_title="LinkedIn Lead Scraper", page_icon="💼")

st.title("💼 LinkedIn Outreach Generator")
st.write("Enter your search query to find LinkedIn profiles and automatically generate personalized outreach messages.")

# Initialize chat history
if "messages" not in st.session_state:
    st.session_state.messages = []

# Display chat messages from history on app rerun
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])

# React to user input
if prompt := st.chat_input("E.g., The best AI engineers on LinkedIn"):
    # Display user message in chat message container
    st.chat_message("user").markdown(prompt)
    # Add user message to chat history
    st.session_state.messages.append({"role": "user", "content": prompt})
    
    # URL for your n8n workflow webhook
    url = "https://digressional-pandora-excludible.ngrok-free.dev/webhook/85ab9b76-6759-453c-8aff-d484f13522dd"
    
    with st.chat_message("assistant"):
        with st.spinner("Searching and generating outreach messages... (This may take a minute)"):
            try:
                response = requests.post(url, json={"message": prompt}, timeout=120)
                
                if response.status_code == 200:
                    data = response.json()
                    
                    if not data:
                        response_text = "No profiles were found or the workflow returned empty data."
                        st.markdown(response_text)
                        st.session_state.messages.append({"role": "assistant", "content": response_text})
                    else:
                        st.success("Successfully generated outreach messages!")
                        
                        response_md = ""
                        for idx, item in enumerate(data):
                            # Accommodating the extra space in the 'name ' key returned by n8n
                            name = item.get("name", item.get("name ", "Unknown"))
                            linkedin_url = item.get("linkedIn_url", item.get("linkedin_url", "#"))
                            generated_message = item.get("generated_message", "No message generated.")
                            
                            profile_md = f"### {idx+1}. [{name}]({linkedin_url})\n**Outreach Message:**\n> {generated_message}\n\n---"
                            st.markdown(profile_md)
                            response_md += profile_md + "\n"
                            
                        st.session_state.messages.append({"role": "assistant", "content": response_md})
                        
                else:
                    error_msg = f"Error: Received status code {response.status_code} from n8n workflow."
                    st.error(error_msg)
                    st.session_state.messages.append({"role": "assistant", "content": error_msg})
                    
            except Exception as e:
                error_msg = f"An error occurred: {e}"
                st.error(error_msg)
                st.session_state.messages.append({"role": "assistant", "content": error_msg})
