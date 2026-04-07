from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough
from app.services.vector_store import get_vector_store
from app.services.llm_manager import get_llm, get_active_model, is_quota_error


# Custom prompt template for RAG
RAG_PROMPT_TEMPLATE = """You are a helpful assistant that answers questions based on the provided document context.
Use the following pieces of context to answer the question. If you don't know the answer based on the context,
say "I don't have enough information in the document to answer this question."

Always be accurate and cite the relevant parts of the document when possible.

Context:
{context}

Question: {question}

Answer:"""

RAG_PROMPT = PromptTemplate(
    template=RAG_PROMPT_TEMPLATE,
    input_variables=["context", "question"],
)


def _format_docs(docs):
    """Format retrieved documents into a single string."""
    return "\n\n".join(doc.page_content for doc in docs)


def query_rag(question: str) -> dict:
    """
    Query the RAG pipeline with a question.

    Returns:
        dict with keys: answer, sources, model_used, quota_exceeded, error_message, auto_switched
    """
    vector_store = get_vector_store()

    if vector_store is None:
        return {
            "answer": "No document has been uploaded yet. Please upload a document first.",
            "sources": [],
            "model_used": get_active_model(),
            "quota_exceeded": False,
            "error_message": None,
            "auto_switched": False
        }
        
    return _execute_rag(question, vector_store, is_retry=False)


def _execute_rag(question: str, vector_store, is_retry: bool = False) -> dict:
    from app.services.llm_manager import switch_model, get_fallback_model
    
    try:
        llm = get_llm()
        retriever = vector_store.as_retriever(search_kwargs={"k": 4})

        # Retrieve source documents first
        source_documents = retriever.invoke(question)

        # Build the LCEL chain
        rag_chain = (
            {"context": retriever | _format_docs, "question": RunnablePassthrough()}
            | RAG_PROMPT
            | llm
            | StrOutputParser()
        )

        answer = rag_chain.invoke(question)

        # Extract source info
        sources = []
        seen_pages = set()
        for doc in source_documents:
            page = doc.metadata.get("page", 0)
            if page not in seen_pages:
                seen_pages.add(page)
                sources.append({
                    "page": page + 1,  # Convert 0-indexed to 1-indexed
                    "content": doc.page_content[:200] + "..." if len(doc.page_content) > 200 else doc.page_content,
                })

        return {
            "answer": answer,
            "sources": sources,
            "model_used": get_active_model(),
            "quota_exceeded": False,
            "error_message": None,
            "auto_switched": is_retry,
        }

    except Exception as e:
        if is_quota_error(e) and not is_retry:
            # AUTOMATIC FALLBACK INITIATED
            fallback = get_fallback_model()
            switch_model(fallback)
            return _execute_rag(question, vector_store, is_retry=True)
            
        return {
            "answer": "",
            "sources": [],
            "model_used": get_active_model(),
            "quota_exceeded": True if is_quota_error(e) else False,
            "error_message": f"An error occurred: {str(e)}",
            "auto_switched": False
        }
