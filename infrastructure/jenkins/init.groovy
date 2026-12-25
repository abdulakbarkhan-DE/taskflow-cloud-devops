import jenkins.model.Jenkins
import hudson.security.HudsonPrivateSecurityRealm
import hudson.security.FullControlOnceLoggedInAuthorizationStrategy
import com.cloudbees.plugins.credentials.SystemCredentialsProvider
import com.cloudbees.plugins.credentials.CredentialsScope
import org.jenkinsci.plugins.plaincredentials.impl.StringCredentialsImpl
import hudson.util.Secret
import org.jenkinsci.plugins.workflow.job.WorkflowJob
import org.jenkinsci.plugins.workflow.cps.CpsScmFlowDefinition
import hudson.plugins.git.GitSCM
import hudson.plugins.git.UserRemoteConfig
import hudson.plugins.git.BranchSpec

def j=Jenkins.get()
def realm=new HudsonPrivateSecurityRealm(false)
realm.createAccount('projectadmin',new File('/run/project-secrets/jenkins-password').text.trim())
j.setSecurityRealm(realm)
def auth=new FullControlOnceLoggedInAuthorizationStrategy()
auth.setAllowAnonymousRead(false)
j.setAuthorizationStrategy(auth)
def store=SystemCredentialsProvider.getInstance().getStore()
['dockerhub-username':'dockerhub-username','dockerhub-token':'dockerhub-token','taskflow-app-url':'app-url'].each { id, filename ->
 if(!SystemCredentialsProvider.getInstance().getCredentials().any { it.id==id }) {
 store.addCredentials(com.cloudbees.plugins.credentials.domains.Domain.global(),new StringCredentialsImpl(CredentialsScope.GLOBAL,id,'TaskFlow project credential',Secret.fromString(new File('/run/project-secrets/'+filename).text.trim())))
 }
}
if(j.getItem('TaskFlow-Azure')==null){
 def job=j.createProject(WorkflowJob,'TaskFlow-Azure')
 def scm=new GitSCM([new UserRemoteConfig('https://github.com/abdulakbarkhan-DE/taskflow-cloud-devops.git',null,null,null)],[new BranchSpec('*/main')],false,[],null,null,[])
 job.setDefinition(new CpsScmFlowDefinition(scm,'Jenkinsfile'))
 job.save()
}
j.setNumExecutors(1)
j.save()
