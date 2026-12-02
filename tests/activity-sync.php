<?php
// Standalone fixture: fake WordPress storage/HTTP, no site or service writes.
namespace FeedbackPress;
define('ABSPATH', __DIR__ . '/');
$GLOBALS['uid']=1; $GLOBALS['email']='owner@example.test'; $GLOBALS['proof']='grant'; $GLOBALS['project']='project-a'; $GLOBALS['now']=time();
$GLOBALS['cache']=[]; $GLOBALS['options']=[]; $GLOBALS['reads']=0;
class Service {
 public static array $calls=[];
 public static bool $changed=false;
 public static bool $fail=false;
 public static function connection(){return ['project'=>$GLOBALS['project'],'token'=>'credential-sentinel'];}
 public static function ensureConnection(){return self::connection();}
 public static function home(){return 'https://environment.example.test';}
 public static function request($method,$path,...$args){self::$calls[]=[$method,$path];if(self::$fail)throw new \RuntimeException('Unavailable',503);return ['changes'=>self::$changed?[['cursor'=>'12']]:[]];}
 public static function snapshot(){self::$calls[]=['GET','snapshot'];return ['issues'=>[['id'=>'synthetic','body'=>'private for '.$GLOBALS['uid']]],'cursor'=>'12'];}
}
class Admin {static function routes($route){}}
class ReviewAccess {static function routes($route){} static function cookie(){return $GLOBALS['proof'];}}
class Email_Verification {static function current($c){return [];}}
class ErrorResult {function __construct(public $code,public $message,public $data){}}
class_alias(ErrorResult::class,'WP_Error');
class Request {function __construct(private $since){}function get_param($key){return $this->since;}}
function register_rest_route($ns,$path,$args){$GLOBALS['routes'][$path]=$args;}
function add_filter(...$args){}
function get_transient($key){$row=$GLOBALS['cache'][$key]??null;return $row&&$row['expires']>$GLOBALS['now']?$row['value']:false;}
function set_transient($key,$value,$ttl){$GLOBALS['cache'][$key]=['value'=>$value,'expires'=>$GLOBALS['now']+$ttl];}
function get_option($key,$fallback=[]){return $GLOBALS['options'][$key]??$fallback;}
function update_option($key,$value,...$args){$GLOBALS['options'][$key]=$value;}
function delete_option($key){unset($GLOBALS['options'][$key]);}
function add_option($key,$value,...$args){if(isset($GLOBALS['options'][$key]))return false;$GLOBALS['options'][$key]=$value;return true;}
function wp_cache_delete(...$args){}
function wp_generate_uuid4(){return bin2hex(random_bytes(16));}
function wp_json_encode($value){return json_encode($value);}
function wp_salt(){return 'fixture-only-salt';}
function get_current_user_id(){return $GLOBALS['uid'];}
function wp_get_current_user(){return (object)['user_email'=>$GLOBALS['email']];}
function is_user_logged_in(){return $GLOBALS['uid']>0;}
function settings(){return ['mode'=>'everyone'];}
function home_url(){return Service::home().'/';}
function untrailingslashit($value){return rtrim($value,'/');}
function usleep($value){if(isset($GLOBALS['duringWait'])){$fn=$GLOBALS['duringWait'];unset($GLOBALS['duringWait']);$fn();}}
require dirname(__DIR__).'/includes/api.php';
API::routes();$run=$GLOBALS['routes']['/sync/activity']['callback'];
function check($value,$message){if(!$value)throw new \RuntimeException($message);}
$first=$run(new Request('0'));check(count(Service::$calls)===2,'Initial snapshot calls');
Service::$calls=[];check($run(new Request('0'))===$first&&Service::$calls===[],'Second browser did not share snapshot');
$run(new Request('12'));check(Service::$calls===[['GET','/changes?after=12']],'Unchanged cursor read');Service::$calls=[];
$run(new Request('12'));check(Service::$calls===[],'Unchanged polling was not coalesced');
$GLOBALS['now']+=61;$run(new Request('12'));check(count(Service::$calls)===1,'Expired poll not refreshed');Service::$calls=[];
API::invalidatePolls();$run(new Request('12'));check(count(Service::$calls)===1,'Mutation did not invalidate');
$GLOBALS['uid']=2;$GLOBALS['email']='other@example.test';$second=$run(new Request('0'));check($second['issues'][0]['body']==='private for 2','Cross-user private snapshot leaked');
$GLOBALS['uid']=1;$GLOBALS['email']='owner@example.test';$GLOBALS['project']='project-b';Service::$calls=[];$run(new Request('0'));check(count(Service::$calls)===2,'Connection scope was not isolated');
$GLOBALS['uid']=0;$GLOBALS['email']='';$GLOBALS['proof']='guest-a';$run(new Request('0'));$GLOBALS['proof']='guest-b';Service::$calls=[];$run(new Request('0'));check(count(Service::$calls)===2,'Guest grants were not isolated');
$denied=API::privateRead();check($denied instanceof ErrorResult&&$denied->data['status']===403,'Private cache route admitted guest');
$GLOBALS['uid']=1;$GLOBALS['email']='owner@example.test';API::invalidatePolls();Service::$fail=true;check($run(new Request('1')) instanceof ErrorResult,'Service failure not returned');Service::$fail=false;Service::$calls=[];$run(new Request('1'));check(count(Service::$calls)===1,'Failed result was cached');
// A concurrent browser waits for the first result instead of contacting the service.
API::invalidatePolls();
$read=function(){return ['counts'=>[['issue_id'=>'fixture','count'=>7]]];};
API::poll('/note-counts',$read);$key=array_key_last($GLOBALS['cache']);$cached=$GLOBALS['cache'][$key];unset($GLOBALS['cache'][$key]);
$generation=get_option('feedbackpress_poll_generation_v1','');$lock=$key.'_'.substr(hash('sha256',$generation.'/note-counts'),0,16).'_lock';$GLOBALS['options'][$lock]=['owner'=>'other-process','expires'=>time()+60];
$GLOBALS['duringWait']=function()use($key,$cached){$GLOBALS['cache'][$key]=$cached;};
check(API::poll('/note-counts',function(){throw new \RuntimeException('Duplicate remote read');})['counts'][0]['count']===7,'Concurrent result was not reused');unset($GLOBALS['options'][$lock]);
check(!str_contains(json_encode($GLOBALS['cache']),'credential-sentinel'),'Credentials entered cache values');
check($GLOBALS['routes']['/sync/activity']['permission_callback']===[API::class,'read'],'Activity permission changed');
$count=count($GLOBALS['cache']);API::invalidatePolls();API::poll('/note-counts',$read);check(count($GLOBALS['cache'])===$count,'Generations accumulated payload copies');
$largeReads=0;$large=function()use(&$largeReads){$largeReads++;return ['body'=>str_repeat('x',2*1024*1024+1)];};API::poll('/oversized',$large);API::poll('/oversized',$large);check($largeReads===2,'Oversized response entered bounded cache');
echo "PASS actor/project/grant-isolated 60s cache, shared cursor snapshots, mutation invalidation, expiry, concurrent wait, failure recovery and private-route guest denial.\n";
