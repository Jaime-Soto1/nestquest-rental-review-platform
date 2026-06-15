window.addEventListener('load', async() => 
{
    try
    {
        const response= await fetch('/checkSession');

        const results =await response.json();
        if(response.ok)
            {
                if(results.loggedIn)
                {
                    document.getElementById('loggedInUserDisplaySpan').textContent=results.username;
                    document.getElementById('userDisplayDiv').style.display='block'; 
                }
                else
                {
                    document.getElementById('userDisplayDiv').style.display='none';
                }
            }
    }
    catch(error)
    {
        console.error('Error in fetching session data:', error);
        alert('Error in fetching session data');
    }
});